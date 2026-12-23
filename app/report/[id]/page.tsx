import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Results from "@/app/components/results";
import { getPublicReport, type PublicReport } from "@/lib/reports";
import { getSupabaseServer } from "@/lib/supabase-server";

async function readPublicReport(id: string): Promise<PublicReport | null> {
  const supabase = getSupabaseServer();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("reports")
    .select("id, created_at, workload, result")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) return null;
  return getPublicReport(data);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const report = await readPublicReport(id);
  const base = process.env.NEXT_PUBLIC_APP_URL
    ? new URL(process.env.NEXT_PUBLIC_APP_URL)
    : undefined;
  const imageUrl = base
    ? new URL(`/report/${encodeURIComponent(id)}/opengraph-image`, base).toString()
    : `/report/${encodeURIComponent(id)}/opengraph-image`;

  if (!report) {
    return {
      metadataBase: base,
      title: "TokenTrim report",
      description: "Public TokenTrim by Meterline cost report.",
    };
  }

  const result = report.result.result;
  return {
    metadataBase: base,
    title: `TokenTrim savings: ${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(result.headlineMonthlySaving)}/month`,
    description: `Current ${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(result.currentMonthlyCost)} / month -> optimised ${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(result.organicOptimisedMonthlyCost)} / month.`,
    openGraph: {
      title: "TokenTrim by Meterline",
      description: `Current ${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(result.currentMonthlyCost)} / month -> optimised ${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(result.organicOptimisedMonthlyCost)} / month.`,
      type: "website",
      images: [imageUrl],
    },
    twitter: {
      card: "summary_large_image",
      title: "TokenTrim by Meterline",
      description: `Monthly savings ${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(result.headlineMonthlySaving)}.`,
      images: [imageUrl],
    },
  };
}

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = await readPublicReport(id);
  if (!report) notFound();
  return <Results report={report} />;
}
