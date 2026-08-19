import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { txn, order, apiKey: clientApiKey } = body;

    const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY || clientApiKey;

    if (!apiKey || apiKey.trim() === "" || apiKey === "your_gemini_api_key_here") {
      return NextResponse.json({
        reason: `Anomaly detected on transaction ${txn?.id || "N/A"} (${txn?.provider || "UPI"}). API Key not set for live Gemini analysis.`,
        confidenceScore: 0.85,
        businessImpact: "Unclassified payment discrepancy requiring review.",
        recommendedAction: "Configure GEMINI_API_KEY in .env for real-time AI root cause generation.",
        isApiKeyMissing: true,
      });
    }

    const prompt = `You are an AI payment reconciliation engineer. Analyze the following payment transaction anomaly and return ONLY a strict valid JSON object with 4 keys: "reason", "confidenceScore" (number between 0.70 and 0.99), "businessImpact", and "recommendedAction".

Transaction Details:
- Transaction ID: ${txn.id}
- UTR: ${txn.utr}
- Provider: ${txn.provider}
- Amount: ₹${txn.amount}
- Status: ${txn.status}
- Reconciliation Category: ${txn.reconciliationStatus}
- Webhook Received: ${txn.webhookReceived}
- Bank: ${txn.bank}
- Customer VPA: ${txn.customerVpa}

Order Details:
- Order ID: ${order?.orderId}
- Customer Name: ${order?.customerName}
- Order Status: ${order?.status}

Return format (JSON only, no markdown wrapping, no markdown backticks):
{
  "reason": "Technical root cause explanation",
  "confidenceScore": 0.95,
  "businessImpact": "Impact on cash flow, revenue or customer experience",
  "recommendedAction": "Action step to auto-resolve or mitigate"
}`;

    const modelsToTry = [
      "gemini-3.5-flash",
      "gemini-3.6-flash",
      "gemini-3.5-flash-lite",
      "gemini-3.1-flash-lite",
      "gemini-2.5-flash",
      "gemini-2.0-flash",
      "gemini-1.5-flash",
      "gemini-1.5-pro",
    ];
    let aiResponseJSON = null;

    for (const modelName of modelsToTry) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.3, maxOutputTokens: 2000 },
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
          const cleanedText = rawText.replace(/```json/g, "").replace(/```/g, "").trim();
          try {
            aiResponseJSON = JSON.parse(cleanedText);
            break;
          } catch (parseError) {
            console.error(`Failed to parse JSON response from ${modelName}:`, parseError);
          }
        } else {
          // Abort fallback loop early on invalid keys or permission issues
          if ([400, 401, 403].includes(response.status)) {
            break;
          }
        }
      } catch (e) {
        console.error(`Error querying ${modelName}:`, e);
      }
    }

    if (!aiResponseJSON) {
      return NextResponse.json({
        reason: `Anomaly on ${txn.provider} transaction ${txn.id} (${txn.reconciliationStatus}). Gemini API returned invalid response format.`,
        confidenceScore: 0.8,
        businessImpact: "Risk of delayed settlement or customer support escalation.",
        recommendedAction: "Retry AI analysis or review via NPCI portal.",
      });
    }

    return NextResponse.json(aiResponseJSON);
  } catch (error: any) {
    console.error("Error in AI Insights route:", error);
    return NextResponse.json(
      { error: error?.message || "Internal server error" },
      { status: 500 }
    );
  }
}
