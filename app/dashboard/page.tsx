"use client";
import { useState, useEffect, useCallback } from "react";
import { format, addDays, subDays } from "date-fns";
import { ChevronLeft, ChevronRight, Plus, Trash2, RefreshCw, Zap } from "lucide-react";
import { CATEGORIES } from "@/lib/rapp";

type TimeBlock = {
  id: string;
  date: string;
  start_time: number;
  end_time: number;
  category: string;
  note?: string;
};

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const SLOTS_PER_HOUR = 2;
const TOTAL_SLOTS = 48;

function minutesToLabel(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  const ampm = h >= 12 ? "PM" : "AM";
  const hr = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hr}:${m.toString().padStart(2, "0")} ${ampm}`;
}

export default function DashboardPage() {
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [blocks, setBlocks] = useState<TimeBlock[]>([]);
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState<number | null>(null);
  const [dragEnd, setDragEnd] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("working");
  const [loading, setLoading] = useState(false);
  const [rappScore, setRappScore] = useState<null | { total: number; relaxed: number; activeLife: number; positiveThinking: number; protection: number }>(null);
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [manualStart, setManualStart] = useState("09:00");
  const [manualEnd, setManualEnd] = useState("10:00");
  const [note, setNote] = useState("");

  const fetchBlocks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/time-blocks?date=${date}`);
      const data = await res.json();
      setBlocks(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => { fetchBlocks(); }, [fetchBlocks]);

  const getBlockAtSlot = (slot: number) => {
    const minutes = slot * 30;
    return blocks.find(b => minutes >= b.start_time && minutes < b.end_time);
  };

  const handleSlotMouseDown = (slot: number) => {
    if (getBlockAtSlot(slot)) return;
    setDragging(true);
    setDragStart(slot);
    setDragEnd(slot);
  };

  const handleSlotMouseEnter = (slot: number) => {
    if (dragging && dragStart !== null) setDragEnd(slot);
  };

  const handleMouseUp = async () => {
    if (!dragging || dragStart === null || dragEnd === null) { setDragging(false); return; }
    const start = Math.min(dragStart, dragEnd) * 30;
    const end = (Math.max(dragStart, dragEnd) + 1) * 30;
    setDragging(false);
    setDragStart(null);
    setDragEnd(null);
    await saveBlock(start, end, selectedCategory, "");
  };

  const saveBlock = async (startTime: number, endTime: number, category: string, noteText: string) => {
    await fetch("/api/time-blocks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, startTime, endTime, category, note: noteText }),
    });
    fetchBlocks();
  };

  const deleteBlock = async (id: string) => {
    await fetch(`/api/time-blocks?id=${id}`, { method: "DELETE" });
    fetchBlocks();
  };

  const calcRAPP = async () => {
    const res = await fetch("/api/rapp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date }),
    });
    const data = await res.json();
    setRappScore({ total: data.total, relaxed: data.relaxed, activeLife: data.activeLife, positiveThinking: data.positiveThinking, protection: data.protection });
  };

  const addManualBlock = async () => {
    const [sh, sm] = manualStart.split(":").map(Number);
    const [eh, em] = manualEnd.split(":").map(Number);
    const startTime = sh * 60 + sm;
    const endTime = eh * 60 + em;
    if (endTime <= startTime) return alert("End time must be after start time");
    await saveBlock(startTime, endTime, selectedCategory, note);
    setShowAddPanel(false);
    setNote("");
  };

  const totalTracked = blocks.reduce((s, b) => s + (b.end_time - b.start_time), 0);

  return (
    <div className="p-6 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-700">Time Grid</h1>
          <p className="text-text-muted text-sm font-mono mt-0.5">
            {format(new Date(date + "T12:00:00"), "EEEE, MMMM d yyyy")} · {(totalTracked / 60).toFixed(1)}h tracked
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setDate(format(subDays(new Date(date + "T12:00:00"), 1), "yyyy-MM-dd"))} className="p-2 bg-bg-elevated border border-bg-border rounded-lg hover:border-brand-blue/50 transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <input type="date" value={date} onChange={e => setDate(e.target.value)}
            className="bg-bg-elevated border border-bg-border rounded-lg px-3 py-2 text-sm font-mono text-text-primary" />
          <button onClick={() => setDate(format(addDays(new Date(date + "T12:00:00"), 1), "yyyy-MM-dd"))} className="p-2 bg-bg-elevated border border-bg-border rounded-lg hover:border-brand-blue/50 transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
          <button onClick={() => setDate(format(new Date(), "yyyy-MM-dd"))} className="px-3 py-2 bg-bg-elevated border border-bg-border rounded-lg text-xs font-mono hover:border-brand-blue/50 transition-colors">
            Today
          </button>
          <button onClick={() => setShowAddPanel(!showAddPanel)} className="flex items-center gap-1.5 px-3 py-2 bg-brand-blue/15 border border-brand-blue/30 text-brand-blue rounded-lg text-xs font-medium hover:bg-brand-blue/25 transition-colors">
            <Plus className="w-3.5 h-3.5" /> Add Block
          </button>
          <button onClick={calcRAPP} className="flex items-center gap-1.5 px-3 py-2 bg-brand-purple/15 border border-brand-purple/30 text-brand-purple rounded-lg text-xs font-medium hover:bg-brand-purple/25 transition-colors">
            <Zap className="w-3.5 h-3.5" /> Calc RAPP
          </button>
        </div>
      </div>

      {/* Add panel */}
      {showAddPanel && (
        <div className="bg-bg-card border border-bg-border rounded-xl p-5 mb-5 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="text-xs text-text-muted font-mono mb-1 block">Start Time</label>
            <input type="time" value={manualStart} onChange={e => setManualStart(e.target.value)}
              className="w-full bg-bg-elevated border border-bg-border rounded-lg px-3 py-2 text-sm font-mono text-text-primary" />
          </div>
          <div>
            <label className="text-xs text-text-muted font-mono mb-1 block">End Time</label>
            <input type="time" value={manualEnd} onChange={e => setManualEnd(e.target.value)}
              className="w-full bg-bg-elevated border border-bg-border rounded-lg px-3 py-2 text-sm font-mono text-text-primary" />
          </div>
          <div>
            <label className="text-xs text-text-muted font-mono mb-1 block">Note (optional)</label>
            <input value={note} onChange={e => setNote(e.target.value)} placeholder="e.g. deep work session"
              className="w-full bg-bg-elevated border border-bg-border rounded-lg px-3 py-2 text-sm text-text-primary placeholder:text-text-muted" />
          </div>
          <div className="flex items-end">
            <button onClick={addManualBlock} className="w-full px-4 py-2 bg-brand-blue text-white rounded-lg text-sm font-medium hover:bg-blue-500 transition-colors">
              Save Block
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Time grid */}
        <div className="xl:col-span-3">
          <div className="bg-bg-card border border-bg-border rounded-xl overflow-hidden">
            {/* Hour labels */}
            <div className="flex border-b border-bg-border bg-bg-elevated px-4 py-1.5 overflow-x-auto">
              <div className="w-8 flex-shrink-0" />
              {HOURS.map(h => (
                <div key={h} className="flex-1 text-center text-[10px] font-mono text-text-muted min-w-[18px]">
                  {h === 0 ? "12a" : h < 12 ? `${h}a` : h === 12 ? "12p" : `${h - 12}p`}
                </div>
              ))}
            </div>

            {/* Grid */}
            <div
              className="flex items-center overflow-x-auto px-4 py-3 select-none"
              onMouseLeave={() => { if (dragging) handleMouseUp(); }}
              onMouseUp={handleMouseUp}
            >
              <div className="w-8 flex-shrink-0 text-[10px] font-mono text-text-muted">
                {format(new Date(date + "T12:00:00"), "EEE")}
              </div>
              <div className="flex flex-1">
                {Array.from({ length: TOTAL_SLOTS }).map((_, slot) => {
                  const block = getBlockAtSlot(slot);
                  const isInDrag = dragging && dragStart !== null && dragEnd !== null &&
                    slot >= Math.min(dragStart, dragEnd) && slot <= Math.max(dragStart, dragEnd);
                  const bgColor = block ? CATEGORIES[block.category]?.color || "#475569"
                    : isInDrag ? CATEGORIES[selectedCategory]?.color || "#4f8ef7" : undefined;
                  return (
                    <div
                      key={slot}
                      className="time-cell flex-1"
                      style={{ backgroundColor: bgColor, opacity: block ? 0.85 : isInDrag ? 0.6 : 1, minWidth: 18 }}
                      onMouseDown={() => handleSlotMouseDown(slot)}
                      onMouseEnter={() => handleSlotMouseEnter(slot)}
                      title={block ? `${block.category} · ${minutesToLabel(block.start_time)} - ${minutesToLabel(block.end_time)}${block.note ? " · " + block.note : ""}` : minutesToLabel(slot * 30)}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Legend */}
          <div className="mt-4 bg-bg-card border border-bg-border rounded-xl p-4">
            <p className="text-xs text-text-muted font-mono mb-3 uppercase tracking-widest">Category — click to select, drag on grid to paint</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(CATEGORIES).map(([key, { label, color }]) => (
                <button key={key} onClick={() => setSelectedCategory(key)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs transition-all border ${
                    selectedCategory === key ? "border-white/40 scale-105" : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                  style={{ backgroundColor: color + "30", color }}>
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Blocks list */}
          {blocks.length > 0 && (
            <div className="mt-4 bg-bg-card border border-bg-border rounded-xl overflow-hidden">
              <div className="px-5 py-3 border-b border-bg-border flex items-center justify-between">
                <p className="text-sm font-display font-600">Logged Blocks</p>
                <button onClick={fetchBlocks} className="p-1 hover:text-brand-blue transition-colors">
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="divide-y divide-bg-border max-h-64 overflow-y-auto">
                {blocks.sort((a, b) => a.start_time - b.start_time).map(b => {
                  const cat = CATEGORIES[b.category];
                  const dur = b.end_time - b.start_time;
                  return (
                    <div key={b.id} className="flex items-center gap-3 px-5 py-3 hover:bg-bg-elevated transition-colors group">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: cat?.color || "#475569" }} />
                      <span className="font-mono text-xs text-text-muted">{minutesToLabel(b.start_time)} – {minutesToLabel(b.end_time)}</span>
                      <span className="text-sm text-text-primary flex-1">{cat?.label || b.category}</span>
                      {b.note && <span className="text-xs text-text-muted italic truncate max-w-[150px]">{b.note}</span>}
                      <span className="font-mono text-xs text-text-muted">{(dur / 60).toFixed(1)}h</span>
                      <button onClick={() => deleteBlock(b.id)} className="opacity-0 group-hover:opacity-100 p-1 hover:text-brand-red transition-all">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right panel */}
        <div className="space-y-4">
          {/* Daily stats */}
          <div className="bg-bg-card border border-bg-border rounded-xl p-5">
            <p className="font-mono text-xs text-text-muted uppercase tracking-widest mb-4">Daily Summary</p>
            {Object.entries(CATEGORIES).map(([key, { label, color }]) => {
              const mins = blocks.filter(b => b.category === key).reduce((s, b) => s + (b.end_time - b.start_time), 0);
              if (mins === 0) return null;
              return (
                <div key={key} className="mb-2">
                  <div className="flex justify-between text-xs mb-1">
                    <span style={{ color }}>{label}</span>
                    <span className="font-mono text-text-muted">{(mins / 60).toFixed(1)}h</span>
                  </div>
                  <div className="h-1 bg-bg-elevated rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${Math.min(100, (mins / 480) * 100)}%`, backgroundColor: color }} />
                  </div>
                </div>
              );
            })}
            {blocks.length === 0 && <p className="text-text-muted text-xs">No blocks logged yet. Drag on the grid or use Add Block.</p>}
          </div>

          {/* RAPP mini */}
          {rappScore && (
            <div className="bg-bg-card border border-brand-blue/30 rounded-xl p-5">
              <p className="font-mono text-xs text-brand-blue uppercase tracking-widest mb-4">RAPP Score</p>
              <div className="flex justify-center mb-4">
                <div className="relative w-28 h-28">
                  <svg viewBox="0 0 112 112" className="w-full h-full -rotate-90">
                    <circle cx="56" cy="56" r="44" fill="none" stroke="#1a2035" strokeWidth="10" />
                    <circle cx="56" cy="56" r="44" fill="none" stroke="#4f8ef7" strokeWidth="10"
                      strokeDasharray={`${2 * Math.PI * 44}`}
                      strokeDashoffset={`${2 * Math.PI * 44 * (1 - rappScore.total / 100)}`}
                      className="rapp-ring" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display text-3xl font-800 text-brand-blue">{rappScore.total.toFixed(0)}</span>
                    <span className="font-mono text-[10px] text-text-muted">/100</span>
                  </div>
                </div>
              </div>
              {[
                { label: "Relaxed", val: rappScore.relaxed, color: "#2dd4bf" },
                { label: "Active", val: rappScore.activeLife, color: "#f87171" },
                { label: "Positive", val: rappScore.positiveThinking, color: "#a78bfa" },
                { label: "Protection", val: rappScore.protection, color: "#fbbf24" },
              ].map(p => (
                <div key={p.label} className="mb-1.5">
                  <div className="flex justify-between text-xs mb-0.5">
                    <span className="text-text-secondary">{p.label}</span>
                    <span className="font-mono" style={{ color: p.color }}>{p.val.toFixed(1)}/25</span>
                  </div>
                  <div className="h-1 bg-bg-elevated rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${(p.val / 25) * 100}%`, backgroundColor: p.color }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
