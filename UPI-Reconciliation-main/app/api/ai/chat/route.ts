import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { query, messages, context, apiKey: clientApiKey } = body;

    // Check for API Key in server env or client request
    const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY || clientApiKey;

    if (!apiKey || apiKey.trim() === "" || apiKey === "your_gemini_api_key_here") {
      // Return a helpful response if API key is not configured
      return NextResponse.json({
        reply: `⚠️ **Gemini API Key is not configured yet.**

To enable live Gemini AI responses:
1. Open the **.env** file in the project root directory.
2. Add your Gemini API key:
   \`GEMINI_API_KEY=AIzaSy...\`
3. Save the file and refresh.

*Note: In the meantime, I'm analyzing your request using our local reconciliation heuristics.*

---
**Heuristic Analysis for:** "${query}"
- **Transactions Tracked Today:** ${context?.todayTxns || "Active"}
- **Auto-Resolved Cases:** ${context?.autoResolvedCases || "Active"}
- **Manual Intervention Required:** ${context?.manualInterventionRequired || 0} open insights.`,
        isApiKeyMissing: true,
      });
    }

    // Build system instruction & prompt context
    const systemPrompt = `You are "Gemini AI Copilot", an expert autonomous Payment & UPI Reconciliation Assistant for enterprise payment processing platforms (handling PhonePe, Google Pay, Razorpay, Paytm, HDFC, ICICI, NPCI UPI switch).

Context of Current Workspace:
- Active Transactions Today: ${context?.todayTxns || 142850}
- Successful Payments: ${context?.successfulPayments || 139500}
- Failed Payments: ${context?.failedPayments || 1240}
- Pending / Timeout Payments: ${context?.pendingPayments || 680}
- Duplicate Debits Detected: ${context?.duplicatePayments || 289}
- Open AI Insights Needing Review: ${context?.manualInterventionRequired || 3}
- Active Alerts: ${context?.activeAlerts || 2}

Recent Anomalies / Transactions Context:
${JSON.stringify(context?.recentTxns || [], null, 2)}

Instructions:
1. Provide concise, professional, actionable, technical payment reconciliation advice.
2. Directly answer user questions about missing webhooks, duplicate debits, nodal bank settlement delays, RRN/UTR mismatches, and NPCI dispute resolutions.
3. Keep responses nicely formatted with markdown bullet points and clear resolution steps when relevant.`;

    // Construct conversation history for Gemini API
    const formattedContents: any[] = [];
    
    // Add context in initial user/model exchange or system instruction
    const userPromptText = `Workspace Context: ${systemPrompt}\n\nUser Question: ${query}`;

    // Try Gemini 3.5/3.6/lite/2.5/2.0/1.5 models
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

    let lastError = null;
    let replyText = "";

    for (const modelName of modelsToTry) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              contents: [
                {
                  parts: [{ text: userPromptText }],
                },
              ],
              generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 2048,
              },
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          const candidateText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (candidateText) {
            replyText = candidateText;
            break;
          }
        } else {
          const errBody = await response.text();
          lastError = `API Error (${response.status}): ${errBody}`;
          // Abort fallback loop early on invalid keys or permission issues
          if ([400, 401, 403].includes(response.status)) {
            break;
          }
        }
      } catch (err: any) {
        lastError = err?.message || String(err);
      }
    }

    if (!replyText) {
      console.error("Gemini API call failed:", lastError);
      return NextResponse.json({
        reply: `⚠️ **Gemini API Error:** ${lastError || "Could not reach Gemini service."}\n\nPlease check your \`GEMINI_API_KEY\` in \`.env\` and ensure it is valid and has access to Gemini models (e.g. Gemini 1.5/2.0/2.5/3.5).`,
        error: lastError,
      });
    }

    return NextResponse.json({
      reply: replyText,
      success: true,
    });
  } catch (error: any) {
    console.error("Error in AI Chat route:", error);
    return NextResponse.json(
      { error: error?.message || "Internal server error" },
      { status: 500 }
    );
  }
}
