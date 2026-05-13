/** Returns date string 6 calendar months before the given YYYY-MM-DD. */
export function deriveWindowStart(fromStr: string): string {
  const date = new Date(fromStr);
  date.setMonth(date.getMonth() - 6);
  return date.toISOString().split("T")[0];
}

/** Formats a YYYY-MM-DD string as "Mon YYYY" (e.g. "Nov 2025"). */
export function formatWindowDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}
