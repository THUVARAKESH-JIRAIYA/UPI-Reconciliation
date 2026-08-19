// route.ts - Unified API Sync router for Neon database
import { NextResponse } from "next/server";
import {
  isDbConfigured,
  checkConnection,
  getDashboardData,
  dbGetUser,
  dbCreateUser,
  dbAddSimulationWebhook,
  dbResolveInsight,
  dbMarkAlertRead,
  dbRetryWebhook,
  dbReconcileTransaction,
  dbMarkTransactionResolved,
  dbRefundTransaction
} from "@/lib/db";

export async function GET() {
  try {
    if (!isDbConfigured) {
      return NextResponse.json({ dbConnected: false });
    }

    const connected = await checkConnection();
    if (!connected) {
      return NextResponse.json({ dbConnected: false, connectionError: true });
    }

    const data = await getDashboardData();
    return NextResponse.json({ dbConnected: true, ...data });
  } catch (error: any) {
    console.error("GET /api/db failed:", error);
    return NextResponse.json({ dbConnected: false, error: error?.message || "Database fetch error" });
  }
}

export async function POST(req: Request) {
  try {
    if (!isDbConfigured) {
      return NextResponse.json({ success: false, error: "Database not configured" }, { status: 400 });
    }

    const body = await req.json();
    const { action, payload } = body;

    if (!action) {
      return NextResponse.json({ success: false, error: "Missing action parameter" }, { status: 400 });
    }

    switch (action) {
      case "add-simulation-webhook":
        await dbAddSimulationWebhook(payload);
        return NextResponse.json({ success: true });

      case "resolve-insight":
        await dbResolveInsight(payload.insightId);
        return NextResponse.json({ success: true });

      case "mark-alert-read":
        await dbMarkAlertRead(payload.alertId);
        return NextResponse.json({ success: true });

      case "retry-webhook":
        await dbRetryWebhook(payload);
        return NextResponse.json({ success: true });

      case "reconcile-transaction":
        await dbReconcileTransaction(payload);
        return NextResponse.json({ success: true });

      case "mark-transaction-resolved":
        await dbMarkTransactionResolved(payload);
        return NextResponse.json({ success: true });

      case "refund-transaction":
        await dbRefundTransaction(payload);
        return NextResponse.json({ success: true });

      case "auth-login": {
        const { emailOrEmpId, password } = payload;
        const user = await dbGetUser(emailOrEmpId);
        if (!user) {
          return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
        }
        if (user.password !== password) {
          return NextResponse.json({ success: false, error: "Incorrect password" }, { status: 401 });
        }
        const { password: _, ...userWithoutPassword } = user;
        return NextResponse.json({ success: true, user: userWithoutPassword });
      }

      case "auth-signup": {
        const { name, emailOrEmpId, companyName, password } = payload;
        const isEmail = emailOrEmpId.includes("@");
        const normalizedEmailOrEmpId = isEmail ? emailOrEmpId : `${emailOrEmpId}@reconpulse.com`;

        const existingUser = await dbGetUser(normalizedEmailOrEmpId);
        if (existingUser) {
          return NextResponse.json({ success: false, error: "User already exists" }, { status: 400 });
        }

        const newUser = {
          name,
          email: isEmail ? emailOrEmpId : `${emailOrEmpId}@reconpulse.com`,
          employeeId: !isEmail ? emailOrEmpId : undefined,
          companyName,
          password
        };

        await dbCreateUser(newUser);
        const { password: _, ...userWithoutPassword } = newUser;
        return NextResponse.json({ success: true, user: userWithoutPassword });
      }

      default:
        return NextResponse.json({ success: false, error: `Unknown action: ${action}` }, { status: 400 });
    }
  } catch (error: any) {
    console.error("POST /api/db failed:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Internal server error during DB write" },
      { status: 500 }
    );
  }
}
