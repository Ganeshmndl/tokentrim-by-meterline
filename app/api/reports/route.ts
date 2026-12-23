import { NextResponse } from "next/server";
import { workloadFormSchema } from "@/lib/workload-schema";
import { getSupabaseServer } from "@/lib/supabase-server";
import { createReportSnapshot } from "@/lib/reports";

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Send a valid workload payload." }, { status: 400 });
  }

  const parsed = workloadFormSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please fix the workload fields and try again." }, { status: 400 });
  }

  const supabase = getSupabaseServer();
  if (!supabase) {
    return NextResponse.json({ error: "Report creation is temporarily unavailable." }, { status: 500 });
  }

  const snapshot = createReportSnapshot(parsed.data.workloads);
  const { data, error } = await supabase
    .from("reports")
    .insert({
      workload: snapshot.workload,
      result: snapshot,
    })
    .select("id")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "We could not create your report. Please try again." }, { status: 500 });
  }

  return NextResponse.json({ id: data.id, path: `/report/${data.id}` }, { status: 201 });
}
