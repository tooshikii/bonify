"use client";

import type { ScoreBand } from "@/schemas/reliability";

const POSITIVE_KEYWORDS = ["present", "covers", "detected", "savings", "good"];
const RISK_KEYWORDS = ["negative", "late fee", "penalty", "risk", "missing"];

function classify(driver: string): "positive" | "risk" | "neutral" {
  const lower = driver.toLowerCase();
  if (RISK_KEYWORDS.some((k) => lower.includes(k))) return "risk";
  if (POSITIVE_KEYWORDS.some((k) => lower.includes(k))) return "positive";
  return "neutral";
}

const BAND_SUMMARY: Record<ScoreBand, string> = {
  HIGH: "This user demonstrates strong financial reliability with consistent income and payment behaviour.",
  MEDIUM: "This user shows moderate reliability. Some positive signals are offset by areas of concern.",
  LOW: "This user's profile carries notable financial risk indicators that reduce the reliability score.",
};

export function ScoreExplanation({ drivers, band }: { drivers: string[]; band: ScoreBand }) {
  const positive = drivers.filter((d) => classify(d) === "positive");
  const risks = drivers.filter((d) => classify(d) === "risk");
  const neutral = drivers.filter((d) => classify(d) === "neutral");

  return (
    <div className="space-y-4 text-sm">
      <p className="text-gray-300">{BAND_SUMMARY[band]}</p>

      {positive.length > 0 && (
        <div>
          <h3 className="text-emerald-400 font-semibold mb-1">Positive signals</h3>
          <ul className="space-y-1">
            {positive.map((d) => <li key={d} className="text-gray-300 flex gap-2"><span>✓</span>{d}</li>)}
          </ul>
        </div>
      )}

      {risks.length > 0 && (
        <div>
          <h3 className="text-red-400 font-semibold mb-1">Risk signals</h3>
          <ul className="space-y-1">
            {risks.map((d) => <li key={d} className="text-gray-300 flex gap-2"><span>⚠</span>{d}</li>)}
          </ul>
        </div>
      )}

      {neutral.length > 0 && (
        <div>
          <h3 className="text-gray-400 font-semibold mb-1">Other factors</h3>
          <ul className="space-y-1">
            {neutral.map((d) => <li key={d} className="text-gray-400 flex gap-2"><span>–</span>{d}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}
