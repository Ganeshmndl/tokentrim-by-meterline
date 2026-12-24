import { NextResponse } from "next/server";
import { z } from "zod";
import { getSupabaseServer } from "@/lib/supabase-server";
import { leadRequestSchema } from "@/lib/lead-schema";
import { checkInMemoryRateLimit, getClientIp } from "@/lib/rate-limit";

const reportIdSchema = z.string().uuid();

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (!reportIdSchema.safeParse(id).success) {
    return NextResponse.json({ error: "This report link is invalid." }, { status: 400 });
  }

  const ipRate = checkInMemoryRateLimit("lead", getClientIp(request), 5, 10 * 60 * 1000);
  if (!ipRate.allowed) {
    return NextResponse.json(
      { error: "Too many lead submissions from this connection. Please try again later." },
      { status: 429, headers: { "Retry-After": String(ipRate.retryAfterSeconds) } },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a valid lead form." }, { status: 400 });
  }
  const parsed = leadRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please enter a valid email and check the optional fields." },
      { status: 400 },
    );
  }
  if (parsed.data.website) {
    return NextResponse.json({ success: true, emailStatus: "saved", message: "Details saved." }, { status: 200 });
  }

  const supabase = getSupabaseServer();
  if (!supabase) {
    return NextResponse.json(
      { error: "Lead capture is temporarily unavailable. The report link is still available above." },
      { status: 503 },
    );
  }

  const { data: report, error: reportError } = await supabase
    .from("reports")
    .select("id, result")
    .eq("id", id)
    .maybeSingle();
  if (reportError || !report) {
    return NextResponse.json({ error: "We could not find this report." }, { status: 404 });
  }

  const { error: updateError } = await supabase
    .from("reports")
    .update({
      email: parsed.data.email,
      company_name: parsed.data.companyName,
      role: parsed.data.role,
      spend_band: parsed.data.spendBand,
    })
    .eq("id", id);
  if (updateError) {
    return NextResponse.json(
      { error: "We could not save your details. Please try again." },
      { status: 500 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const emailFrom = process.env.EMAIL_FROM;
  if (!apiKey || !emailFrom) {
    return NextResponse.json({
      success: true,
      emailStatus: "not_configured",
      message: "Details saved. Email sending is not configured.",
    });
  }

  const configuredBase = process.env.NEXT_PUBLIC_APP_URL?.trim();
  let reportUrl: string;
  if (configuredBase) {
    try {
      reportUrl = new URL(`/report/${encodeURIComponent(id)}`, configuredBase).toString();
    } catch {
      reportUrl = `${request.headers.get("origin") ?? ""}/report/${encodeURIComponent(id)}`;
    }
  } else {
    reportUrl = `${request.headers.get("origin") ?? ""}/report/${encodeURIComponent(id)}`;
  }

  const snapshot = report.result as {
    result?: {
      currentMonthlyCost?: number;
      organicOptimisedMonthlyCost?: number;
      headlineMonthlySaving?: number;
    };
  };
  const totals = snapshot?.result;
  const money = (value: number | undefined) =>
    typeof value === "number"
      ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(value)
      : "Not available";
  const isTestMode = emailFrom === "onboarding@resend.dev";

  try {
    const resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: emailFrom,
        to: [parsed.data.email],
        subject: "Your TokenTrim report",
        html: `<p>Your TokenTrim report is ready.</p>
          <p>Current spend: ${money(totals?.currentMonthlyCost)}<br>
          Optimised spend: ${money(totals?.organicOptimisedMonthlyCost)}<br>
          Monthly savings: ${money(totals?.headlineMonthlySaving)}</p>
          <p><a href="${reportUrl}">View or copy your report link</a></p>`,
      }),
    });
    if (!resendResponse.ok) {
      return NextResponse.json({
        success: true,
        emailStatus: isTestMode ? "test_mode_restricted" : "unavailable",
        message: isTestMode
          ? "Details saved. Email delivery is in test mode and may be restricted to the Resend account owner."
          : "Details saved. Email delivery is currently unavailable.",
      });
    }
    return NextResponse.json({
      success: true,
      emailStatus: "sent",
      message: "Details saved and email sent.",
    });
  } catch {
    return NextResponse.json({
      success: true,
      emailStatus: isTestMode ? "test_mode_restricted" : "unavailable",
      message: "Details saved. Email delivery is currently unavailable.",
    });
  }
}
