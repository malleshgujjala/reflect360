"use client";
import { getRAPPLabel, type RAPPResult } from "@/lib/rapp";

type Props = {
  result: RAPPResult;
  date?: string;
  compact?: boolean;
};

export function RAPPCard({ result, compact = false }: Props) {
  const { label, color } = getRAPPLabel(result.total);
  const pct = (result.total / 100) * 100;

  if (compact) {
    return (
      <div className="flex items-center gap-3">
        <div className="relative w-12 h-12">
          <svg viewBox="0 0 36 36" className="w-12 h-12 -rotate-90">
            <circle cx="18" cy="18" r="15" fill="none" stroke="#1a2035" strokeWidth="3" />
            <circle
              cx="18" cy="18" r="15" fill="none"
              stroke={color} strokeWidth="3"
              strokeDasharray={`${pct * 0.94} 94`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-[10px] font-bold font-mono-custom" style={{ color }}>
              {Math.round(result.total)}
            </span>
          </div>
        </div>
        <div>
          <div className="text-xs font-medium" style={{ color }}>{label}</div>
          <div className="text-[10px] text-[#475569]">RAPP Score</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Total Score */}
      <div className="flex items-center gap-6">
        <div className="relative w-24 h-24">
          <svg viewBox="0 0 36 36" className="w-24 h-24 -rotate-90">
            <circle cx="18" cy="18" r="15" fill="none" stroke="#1a2035" strokeWidth="2.5" />
            <circle
              cx="18" cy="18" r="15" fill="none"
              stroke={color} strokeWidth="2.5"
              strokeDasharray={`${pct * 0.94} 94`}
              strokeLinecap="round"
              style={{ transition: "stroke-dasharray 1s ease" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold font-mono-custom" style={{ color }}>
              {Math.round(result.total)}
            </span>
            <span className="text-[9px] text-[#475569]">/ 100</span>
          </div>
        </div>
        <div>
          <div className="font-display font-bold text-xl text-white mb-1">{label}</div>
          <div className="text-xs text-[#94a3b8]">Daily RAPP Alignment Score</div>
          <div className="text-[10px] text-[#475569] mt-1">
            Measure not just activity — but alignment.
          </div>
        </div>
      </div>

      {/* Pillars */}
      <div className="grid grid-cols-2 gap-3">
        {result.pillars.map((p) => (
          <div key={p.name} className="bg-[#111520] rounded-xl p-3 border border-[#1a2035]">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5">
                <span className="text-sm">{p.icon}</span>
                <span className="text-xs font-medium text-white">{p.name}</span>
              </div>
              <span className="text-xs font-mono-custom" style={{ color: p.color }}>
                {p.score.toFixed(1)}<span className="text-[#475569]">/{p.max}</span>
              </span>
            </div>
            <div className="h-1.5 bg-[#1a2035] rounded-full overflow-hidden mb-2">
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{ width: `${(p.score / p.max) * 100}%`, backgroundColor: p.color }}
              />
            </div>
            {p.what_helped.length > 0 && (
              <div className="text-[10px] text-[#475569]">
                <span className="text-[#34d399]">+ </span>{p.what_helped.join(", ")}
              </div>
            )}
            {p.what_hurt.length > 0 && (
              <div className="text-[10px] text-[#475569] mt-0.5">
                <span className="text-[#f87171]">− </span>{p.what_hurt.join(", ")}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Insights */}
      {result.insights.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-xs text-[#475569] uppercase tracking-widest font-display">Insights</div>
          {result.insights.map((ins, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-[#94a3b8]">
              <div className="w-1 h-1 rounded-full bg-[#4f8ef7] mt-1.5 flex-shrink-0" />
              {ins}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
