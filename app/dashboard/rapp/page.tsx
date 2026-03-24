"use client";
import { useState, useEffect } from "react";
import { format, subDays } from "date-fns";
import { getRAPPLabel, CATEGORIES } from "@/lib/rapp";
import { Zap, TrendingUp, Info } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis } from "recharts";

export default function RAPPPage() {
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [result, setResult] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const from = format(subDays(new Date(), 30), "yyyy-MM-dd");
    const to = format(new Date(), "yyyy-MM-dd");
    fetch(`/api/rapp?from=${from}&to=${to}`).then(r => r.json()).then(setHistory);
  }, []);

  const calculate = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/rapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date }),
      });
      const data = await res.json();
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  const label = result ? getRAPPLabel(result.total) : null;

  const radarData = result ? [
    { subject: "Relaxed", value: (result.relaxed / 25) * 100 },
    { subject: "Active Life", value: (result.activeLife / 25) * 100 },
    { subject: "Pos. Thinking", value: (result.positiveThinking / 25) * 100 },
    { subject: "Protection", value: (result.protection / 25) * 100 },
  ] : [];

  return (
    <div className="p-6 min-h-screen">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-700">RAPP Score</h1>
        <p className="text-text-muted text-sm font-mono mt-0.5">Measure not just activity — measure alignment.</p>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 mb-6">
        <input type="date" value={date} onChange={e => setDate(e.target.value)}
          className="bg-bg-elevated border border-bg-border rounded-lg px-3 py-2 text-sm font-mono text-text-primary" />
        <button onClick={calculate} disabled={loading}
          className="flex items-center gap-2 px-5 py-2 bg-brand-blue text-white rounded-lg text-sm font-medium hover:bg-blue-500 transition-colors disabled:opacity-50">
          <Zap className="w-4 h-4" />
          {loading ? "Calculating..." : "Calculate RAPP"}
        </button>
      </div>

      {/* What is RAPP */}
      {!result && (
        <div className="bg-bg-card border border-bg-border rounded-xl p-6 mb-6 max-w-2xl">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-brand-blue mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-display font-600 mb-2">What is the RAPP Score?</p>
              <p className="text-text-secondary text-sm leading-relaxed">
                RAPP stands for <strong className="text-brand-teal">Relaxed</strong>, <strong className="text-brand-red">Active Life</strong>, <strong className="text-brand-purple">Positive Thinking</strong>, and <strong className="text-brand-amber">Protection</strong>.
                It&apos;s your daily alignment score from 0 to 100 — measuring not just what you did, but how well you actually lived.
              </p>
              <p className="text-text-muted text-xs mt-2 font-mono">First log time blocks for the selected date, then calculate your RAPP score.</p>
            </div>
          </div>
        </div>
      )}

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main score */}
          <div className="lg:col-span-1 bg-bg-card border border-bg-border rounded-xl p-6">
            <p className="font-mono text-xs text-text-muted uppercase tracking-widest mb-6">
              {format(new Date(date + "T12:00:00"), "EEEE, MMM d")}
            </p>
            <div className="flex justify-center mb-6">
              <div className="relative w-44 h-44">
                <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
                  <circle cx="80" cy="80" r="66" fill="none" stroke="#1a2035" strokeWidth="14" />
                  <circle cx="80" cy="80" r="66" fill="none" stroke={label?.color || "#4f8ef7"} strokeWidth="14"
                    strokeDasharray={`${2 * Math.PI * 66}`}
                    strokeDashoffset={`${2 * Math.PI * 66 * (1 - result.total / 100)}`}
                    className="rapp-ring" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-5xl font-800" style={{ color: label?.color }}>{result.total.toFixed(0)}</span>
                  <span className="font-mono text-xs text-text-muted">/100</span>
                </div>
              </div>
            </div>
            <div className="text-center mb-6">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-mono border" style={{ color: label?.color, borderColor: label?.color + "40", backgroundColor: label?.color + "15" }}>
                {label?.label}
              </span>
            </div>
            <div className="space-y-3">
              {[
                { label: "Relaxed", val: result.relaxed, color: "#2dd4bf", icon: "🌊" },
                { label: "Active Life", val: result.activeLife, color: "#f87171", icon: "⚡" },
                { label: "Positive Thinking", val: result.positiveThinking, color: "#a78bfa", icon: "✨" },
                { label: "Protection", val: result.protection, color: "#fbbf24", icon: "🛡" },
              ].map(p => (
                <div key={p.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="flex items-center gap-1.5 text-text-secondary">{p.icon} {p.label}</span>
                    <span className="font-mono font-600" style={{ color: p.color }}>{p.val.toFixed(1)}/25</span>
                  </div>
                  <div className="h-2 bg-bg-elevated rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${(p.val / 25) * 100}%`, backgroundColor: p.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Radar + insights */}
          <div className="lg:col-span-2 space-y-4">
            {/* Radar */}
            <div className="bg-bg-card border border-bg-border rounded-xl p-5">
              <p className="font-mono text-xs text-text-muted uppercase tracking-widest mb-3">Pillar Balance</p>
              <ResponsiveContainer width="100%" height={220}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#1a2035" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: "#94a3b8", fontSize: 11, fontFamily: "DM Sans" }} />
                  <Radar name="RAPP" dataKey="value" stroke="#4f8ef7" fill="#4f8ef7" fillOpacity={0.15} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Insights */}
            {result.insights?.length > 0 && (
              <div className="bg-bg-card border border-bg-border rounded-xl p-5">
                <p className="font-mono text-xs text-text-muted uppercase tracking-widest mb-3">Insights</p>
                <div className="space-y-2">
                  {result.insights.map((insight: string, i: number) => (
                    <div key={i} className="flex items-start gap-2.5 p-3 bg-bg-elevated rounded-lg">
                      <div className="w-1 h-full min-h-[16px] bg-brand-blue rounded-full flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-text-secondary">{insight}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* History chart */}
      {history.length > 0 && (
        <div className="mt-6 bg-bg-card border border-bg-border rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-brand-blue" />
            <p className="font-display font-600 text-sm">30-Day RAPP Trend</p>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={history.map((h: any) => ({
              date: h.date?.slice(5), total: Number(h.total?.toFixed(1)),
              relaxed: Number(h.relaxed?.toFixed(1)), active: Number(h.active_life?.toFixed(1)),
              positive: Number(h.positive_thinking?.toFixed(1)), protection: Number(h.protection?.toFixed(1)),
            }))}>
              <XAxis dataKey="date" tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "#0c0f1a", border: "1px solid #1a2035", borderRadius: "8px", fontSize: 12 }} />
              <Line type="monotone" dataKey="total" stroke="#4f8ef7" strokeWidth={2} dot={false} name="Total" />
              <Line type="monotone" dataKey="relaxed" stroke="#2dd4bf" strokeWidth={1.5} dot={false} name="Relaxed" />
              <Line type="monotone" dataKey="active" stroke="#f87171" strokeWidth={1.5} dot={false} name="Active" />
              <Line type="monotone" dataKey="positive" stroke="#a78bfa" strokeWidth={1.5} dot={false} name="Positive" />
              <Line type="monotone" dataKey="protection" stroke="#fbbf24" strokeWidth={1.5} dot={false} name="Protection" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Pillar guide */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: "Relaxed", color: "#2dd4bf", icon: "🌊", items: ["Sleep quality (7–9h ideal)", "Meditation", "Reading & reflection", "Calm routines"] },
          { title: "Active Life", color: "#f87171", icon: "⚡", items: ["Exercise (30–60min)", "Walking", "Sport", "Outdoor exposure"] },
          { title: "Positive Thinking", color: "#a78bfa", icon: "✨", items: ["Mood tracking (1–10)", "Learning time", "Social connection", "Reflection"] },
          { title: "Protection", color: "#fbbf24", icon: "🛡", items: ["Meals tracked", "Sleep discipline", "Self-care", "Energy boundaries"] },
        ].map(p => (
          <div key={p.title} className="bg-bg-card border border-bg-border rounded-xl p-4">
            <p className="font-display font-600 text-sm flex items-center gap-2 mb-3" style={{ color: p.color }}>
              {p.icon} {p.title}
              <span className="font-mono text-text-muted text-xs ml-auto">25 pts</span>
            </p>
            {p.items.map(item => (
              <div key={item} className="flex items-center gap-2 mb-1.5">
                <div className="w-1 h-1 rounded-full" style={{ backgroundColor: p.color }} />
                <p className="text-xs text-text-muted">{item}</p>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
