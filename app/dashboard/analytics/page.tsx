"use client";
import { useState, useEffect } from "react";
import { format, subDays } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from "recharts";
import { CATEGORIES } from "@/lib/rapp";
import { TrendingUp, Clock, Calendar } from "lucide-react";

export default function AnalyticsPage() {
  const [data, setData] = useState<any>(null);
  const [range, setRange] = useState("30");

  useEffect(() => {
    const to = format(new Date(), "yyyy-MM-dd");
    const from = format(subDays(new Date(), parseInt(range)), "yyyy-MM-dd");
    fetch(`/api/analytics?from=${from}&to=${to}`).then(r => r.json()).then(setData);
  }, [range]);

  if (!data) return <div className="p-6 text-text-muted font-mono text-sm">Loading analytics...</div>;

  const catData = data.categoryTotals.map((c: any) => ({
    name: CATEGORIES[c.category]?.label || c.category,
    hours: Number((c.total_minutes / 60).toFixed(1)),
    color: CATEGORIES[c.category]?.color || "#475569",
  }));

  const rappData = data.rappTrend.map((r: any) => ({
    date: r.date?.slice(5),
    total: Number(Number(r.total).toFixed(1)),
    relaxed: Number(Number(r.relaxed).toFixed(1)),
    active: Number(Number(r.active_life).toFixed(1)),
    positive: Number(Number(r.positive_thinking).toFixed(1)),
    protection: Number(Number(r.protection).toFixed(1)),
  }));

  const moodData = data.moodTrend.map((m: any) => ({
    date: m.date?.slice(5),
    mood: m.mood,
  }));

  const totalHours = catData.reduce((s: number, c: any) => s + c.hours, 0);
  const avgRapp = rappData.length ? (rappData.reduce((s: any, r: any) => s + r.total, 0) / rappData.length).toFixed(1) : "—";
  const avgMood = moodData.length ? (moodData.reduce((s: any, m: any) => s + Number(m.mood), 0) / moodData.length).toFixed(1) : "—";

  return (
    <div className="p-6 min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-700">Analytics</h1>
          <p className="text-text-muted text-sm font-mono mt-0.5">Patterns, trends, and life intelligence.</p>
        </div>
        <select value={range} onChange={e => setRange(e.target.value)}
          className="bg-bg-elevated border border-bg-border rounded-lg px-3 py-2 text-sm font-mono text-text-primary">
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </select>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { icon: Clock, label: "Total Hours Tracked", value: totalHours.toFixed(1), unit: "hrs", color: "#4f8ef7" },
          { icon: TrendingUp, label: "Avg RAPP Score", value: avgRapp, unit: "/100", color: "#a78bfa" },
          { icon: Calendar, label: "Days with Data", value: String(data.dailyTotals.length), unit: "days", color: "#2dd4bf" },
          { icon: TrendingUp, label: "Avg Mood", value: avgMood, unit: "/10", color: "#fbbf24" },
        ].map(stat => (
          <div key={stat.label} className="bg-bg-card border border-bg-border rounded-xl p-5">
            <div className="flex items-center gap-2 mb-2">
              <stat.icon className="w-4 h-4" style={{ color: stat.color }} />
              <p className="text-xs text-text-muted font-mono">{stat.label}</p>
            </div>
            <p className="font-display text-3xl font-700" style={{ color: stat.color }}>
              {stat.value}<span className="text-sm text-text-muted font-mono ml-0.5">{stat.unit}</span>
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Category bar */}
        <div className="bg-bg-card border border-bg-border rounded-xl p-5">
          <p className="font-display font-600 text-sm mb-4">Hours by Category</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={catData} layout="vertical">
              <XAxis type="number" tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} width={90} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "#0c0f1a", border: "1px solid #1a2035", borderRadius: "8px", fontSize: 12 }} />
              <Bar dataKey="hours" radius={[0, 4, 4, 0]}>
                {catData.map((entry: any, i: number) => <Cell key={i} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart */}
        <div className="bg-bg-card border border-bg-border rounded-xl p-5">
          <p className="font-display font-600 text-sm mb-4">Life Distribution</p>
          {catData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={catData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} dataKey="hours" nameKey="name">
                  {catData.map((entry: any, i: number) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "#0c0f1a", border: "1px solid #1a2035", borderRadius: "8px", fontSize: 12 }}
                  formatter={(val: any) => [`${val}h`, ""]} />
                <Legend wrapperStyle={{ fontSize: 11, color: "#94a3b8" }} />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-text-muted text-sm text-center py-16">No data yet.</p>}
        </div>
      </div>

      {/* RAPP trend */}
      {rappData.length > 0 && (
        <div className="bg-bg-card border border-bg-border rounded-xl p-5 mb-6">
          <p className="font-display font-600 text-sm mb-4">RAPP Score Trend</p>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={rappData}>
              <XAxis dataKey="date" tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "#0c0f1a", border: "1px solid #1a2035", borderRadius: "8px", fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11, color: "#94a3b8" }} />
              <Line type="monotone" dataKey="total" stroke="#4f8ef7" strokeWidth={2.5} dot={false} name="Total" />
              <Line type="monotone" dataKey="relaxed" stroke="#2dd4bf" strokeWidth={1.5} dot={false} name="Relaxed" />
              <Line type="monotone" dataKey="active" stroke="#f87171" strokeWidth={1.5} dot={false} name="Active" />
              <Line type="monotone" dataKey="positive" stroke="#a78bfa" strokeWidth={1.5} dot={false} name="Positive" />
              <Line type="monotone" dataKey="protection" stroke="#fbbf24" strokeWidth={1.5} dot={false} name="Protection" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Mood trend */}
      {moodData.length > 0 && (
        <div className="bg-bg-card border border-bg-border rounded-xl p-5">
          <p className="font-display font-600 text-sm mb-4">Mood Trend</p>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={moodData}>
              <XAxis dataKey="date" tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis domain={[1, 10]} ticks={[1, 3, 5, 7, 10]} tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "#0c0f1a", border: "1px solid #1a2035", borderRadius: "8px", fontSize: 12 }} />
              <Line type="monotone" dataKey="mood" stroke="#a78bfa" strokeWidth={2} dot={{ fill: "#a78bfa", r: 3 }} name="Mood" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {catData.length === 0 && (
        <div className="text-center py-20 text-text-muted">
          <p className="font-display text-xl mb-2">No data yet</p>
          <p className="text-sm font-mono">Start tracking time blocks to see your analytics here.</p>
        </div>
      )}
    </div>
  );
}
