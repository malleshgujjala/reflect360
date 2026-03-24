"use client";
import { useState, useEffect } from "react";
import { format } from "date-fns";
import { BookOpen, Save } from "lucide-react";

export default function ReflectionsPage() {
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [mood, setMood] = useState(7);
  const [note, setNote] = useState("");
  const [wins, setWins] = useState("");
  const [lessons, setLessons] = useState("");
  const [saved, setSaved] = useState(false);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    fetch(`/api/reflections?date=${date}`).then(r => r.json()).then(existing => {
      if (existing) { setMood(existing.mood || 7); setNote(existing.note || ""); setWins(existing.wins || ""); setLessons(existing.lessons || ""); }
      else { setMood(7); setNote(""); setWins(""); setLessons(""); }
    });
  }, [date]);

  useEffect(() => {
    fetch("/api/reflections").then(r => r.json()).then(data => { if (Array.isArray(data)) setHistory(data.slice(0, 14)); });
  }, [saved]);

  const save = async () => {
    await fetch("/api/reflections", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ date, mood, note, wins, lessons }) });
    setSaved(true); setTimeout(() => setSaved(false), 2500);
  };

  const moodColors: string[] = ["", "#f87171", "#fb923c", "#fbbf24", "#fbbf24", "#a3e635", "#4ade80", "#34d399", "#2dd4bf", "#4f8ef7", "#a78bfa"];
  const moodLabels: string[] = ["", "Terrible", "Bad", "Poor", "Meh", "Okay", "Good", "Great", "Excellent", "Amazing", "Peak"];

  return (
    <div className="p-6 min-h-screen">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-700">Reflections</h1>
        <p className="text-text-muted text-sm font-mono mt-0.5">Daily reviews, mood awareness, and personal insight.</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-3">
            <input type="date" value={date} onChange={e => setDate(e.target.value)} className="bg-bg-elevated border border-bg-border rounded-lg px-3 py-2 text-sm font-mono text-text-primary" />
            <span className="text-text-muted text-sm">{format(new Date(date + "T12:00:00"), "EEEE, MMMM d yyyy")}</span>
          </div>
          <div className="bg-bg-card border border-bg-border rounded-xl p-5">
            <p className="font-mono text-xs text-text-muted uppercase tracking-widest mb-4">Mood Rating</p>
            <div className="flex items-center gap-4 mb-3">
              <input type="range" min="1" max="10" value={mood} onChange={e => setMood(Number(e.target.value))} className="flex-1 accent-brand-blue" />
              <div className="flex flex-col items-center min-w-[60px]">
                <span className="font-display text-3xl font-700" style={{ color: moodColors[mood] }}>{mood}</span>
                <span className="text-xs font-mono" style={{ color: moodColors[mood] }}>{moodLabels[mood]}</span>
              </div>
            </div>
            <div className="flex justify-between text-xs font-mono text-text-muted"><span>1 Terrible</span><span>5 Okay</span><span>10 Peak</span></div>
          </div>
          <div className="bg-bg-card border border-bg-border rounded-xl p-5">
            <label className="font-mono text-xs text-text-muted uppercase tracking-widest block mb-3">Day Notes</label>
            <textarea value={note} onChange={e => setNote(e.target.value)} rows={4} placeholder="How did the day feel? What shaped your mood?"
              className="w-full bg-bg-elevated border border-bg-border rounded-lg px-4 py-3 text-sm text-text-primary placeholder:text-text-muted resize-none focus:border-brand-blue/50 outline-none transition-colors leading-relaxed" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-bg-card border border-bg-border rounded-xl p-5">
              <label className="font-mono text-xs text-brand-green uppercase tracking-widest block mb-3">Today&apos;s Wins</label>
              <textarea value={wins} onChange={e => setWins(e.target.value)} rows={3} placeholder="What went well? What are you proud of?"
                className="w-full bg-bg-elevated border border-bg-border rounded-lg px-4 py-3 text-sm text-text-primary placeholder:text-text-muted resize-none focus:border-brand-green/50 outline-none transition-colors" />
            </div>
            <div className="bg-bg-card border border-bg-border rounded-xl p-5">
              <label className="font-mono text-xs text-brand-amber uppercase tracking-widest block mb-3">Key Lessons</label>
              <textarea value={lessons} onChange={e => setLessons(e.target.value)} rows={3} placeholder="What did you learn? What would you change?"
                className="w-full bg-bg-elevated border border-bg-border rounded-lg px-4 py-3 text-sm text-text-primary placeholder:text-text-muted resize-none focus:border-brand-amber/50 outline-none transition-colors" />
            </div>
          </div>
          <button onClick={save} className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium transition-all ${saved ? "bg-brand-green/20 text-brand-green border border-brand-green/30" : "bg-brand-blue text-white hover:bg-blue-500"}`}>
            <Save className="w-4 h-4" />{saved ? "Saved!" : "Save Reflection"}
          </button>
        </div>
        <div>
          <p className="font-mono text-xs text-text-muted uppercase tracking-widest mb-3 flex items-center gap-2"><BookOpen className="w-3.5 h-3.5" /> Recent Entries</p>
          <div className="space-y-3">
            {history.map((entry: any) => (
              <button key={entry.id} onClick={() => setDate(entry.date)} className="w-full text-left bg-bg-card border border-bg-border rounded-xl p-4 hover:border-brand-blue/30 transition-colors">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-xs text-text-muted">{format(new Date(entry.date + "T12:00:00"), "MMM d, EEE")}</span>
                  <span className="font-display font-700 text-sm" style={{ color: moodColors[entry.mood] || "#94a3b8" }}>{entry.mood}/10</span>
                </div>
                {entry.note && <p className="text-xs text-text-muted truncate">{entry.note}</p>}
              </button>
            ))}
            {history.length === 0 && <p className="text-text-muted text-xs font-mono">No reflections yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
