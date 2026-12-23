import { ImageResponse } from "next/og";
import { getSupabaseServer } from "@/lib/supabase-server";

export const alt = "TokenTrim by Meterline cost report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export default async function Image({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = getSupabaseServer();
  let result: { headlineMonthlySaving: number; currentMonthlyCost: number; organicOptimisedMonthlyCost: number } | null = null;

  if (supabase) {
    const { data } = await supabase
      .from("reports")
      .select("id, result")
      .eq("id", id)
      .maybeSingle();
    if (data?.result?.result) {
      result = data.result.result;
    }
  }

  if (!result) {
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 70,
            background: "#f7f4ed",
            color: "#172b28",
            fontFamily: "Arial",
          }}
        >
          <div style={{ display: "flex", fontSize: 34, fontWeight: 700 }}>
            TokenTrim by Meterline
          </div>
        </div>
      ),
      size,
    );
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 70,
          background: "#f7f4ed",
          color: "#172b28",
          fontFamily: "Arial",
        }}
      >
        <div style={{ fontSize: 34, fontWeight: 700 }}>TokenTrim by Meterline</div>
        <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
          <div style={{ display: "flex", width: "100%", fontSize: 68, fontWeight: 800, color: "#126b57", marginTop: 40 }}>
            {`${formatMoney(result.headlineMonthlySaving)} / month`}
          </div>
          <div style={{ display: "flex", width: "100%", fontSize: 40, marginTop: 30 }}>
            {`${formatMoney(result.currentMonthlyCost)} monthly to ${formatMoney(result.organicOptimisedMonthlyCost)} optimised`}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
