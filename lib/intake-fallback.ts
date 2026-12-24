export type IntakeFallbackStatus =
  | "missing_key"
  | "daily_cap"
  | "rate_limit"
  | "invalid_output"
  | "timeout";

export function intakeFallbackMessage(status: IntakeFallbackStatus): string {
  const messages: Record<IntakeFallbackStatus, string> = {
    missing_key: "AI intake is not configured. Please use the manual form below.",
    daily_cap: "Today's AI intake limit has been reached. Please use the manual form below.",
    rate_limit: "This intake limit was reached. Please use the manual form below.",
    invalid_output: "AI could not return a valid workload. Please use the manual form below.",
    timeout: "AI intake timed out. Please use the manual form below.",
  };
  return messages[status];
}
