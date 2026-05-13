"use client";

import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine,
} from "recharts";
import { barColor } from "@/lib/score";
import type { ScoreComponents } from "@/lib/score";

const SIGNALS = [
  { key: "incomeRegularity", label: "Income Regularity", max: 25 },
  { key: "coverageRatio", label: "Coverage Ratio", max: 25 },
  { key: "essentialConsistency", label: "Payment Consistency", max: 25 },
  { key: "resilience", label: "Resilience", max: 25 },
] as const;


interface Props {
  components: ScoreComponents;
  total: number;
}

export function ScoreBreakdownChart({ components, total }: Props) {
  const data = SIGNALS.map(({ key, label, max }) => ({
    label,
    value: Math.round(components[key] * 10) / 10,
    max,
  }));

  return (
    <div className="space-y-4">
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 40, top: 4, bottom: 4 }}>
          <XAxis type="number" domain={[-20, 25]} tick={{ fill: "#9ca3af", fontSize: 11 }} />
          <YAxis type="category" dataKey="label" width={155} tick={{ fill: "#d1d5db", fontSize: 12 }} />
          <Tooltip
            contentStyle={{ background: "#1f2937", border: "1px solid #374151", borderRadius: 8 }}
            labelStyle={{ color: "#f3f4f6" }}
            formatter={(v) => [`${Number(v).toFixed(1)} pts`, "Score"]}
          />
          <ReferenceLine x={0} stroke="#4b5563" />
          <Bar dataKey="value" radius={4}>
            {data.map((d) => (
              <Cell key={d.label} fill={barColor(d.value)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      <p className="text-xs text-gray-500">Total: {total} / 100</p>
    </div>
  );
}
