"use client";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, BarChart3, Zap, Clock, Brain, Shield, Eye, ChevronRight } from "lucide-react";

const RAPP_PILLARS = [
  { name: "Relaxed", icon: "🌊", color: "#2dd4bf", desc: "Sleep quality, meditation, and peaceful recovery rhythms that restore your mind and body." },
  { name: "Active Life", icon: "⚡", color: "#f87171", desc: "Physical movement, exercise, and outdoor engagement that energise your body each day." },
  { name: "Positive Thinking", icon: "✨", color: "#a78bfa", desc: "Constructive self-talk, gratitude, learning, and reflection that strengthen your mindset." },
  { name: "Protection", icon: "🛡", color: "#fbbf24", desc: "Healthy boundaries, nutrition, sleep discipline, and protecting your energy and standards." },
];

const FEATURES = [
  { icon: Clock, title: "Hour-by-Hour Timeline", desc: "Track every 30-minute block across 16+ categories. See where your time actually goes — not where you assume it goes.", color: "#4f8ef7" },
  { icon: BarChart3, title: "Deep Analytics", desc: "Category breakdowns, daily heatmaps, trend lines, and composition charts that reveal the shape of your life.", color: "#2dd4bf" },
  { icon: Zap, title: "RAPP Alignment Score", desc: "Your daily score out of 100 across four pillars. Not just what you did — but how well you lived.", color: "#fbbf24" },
  { icon: Brain, title: "Reflection Engine", desc: "Daily mood logging, end-of-day reviews, wins and lessons. Turn experience into understanding.", color: "#a78bfa" },
  { icon: Eye, title: "Pattern Intelligence", desc: "30, 60, 90-day trend analysis reveals what improves your focus, energy, peace, and performance.", color: "#f87171" },
  { icon: Shield, title: "Personal Dashboard", desc: "One unified space to see the whole of your life — not scattered fragments across apps.", color: "#34d399" },
];

const AUDIENCE = ["Founders", "Athletes", "Creators", "Thinkers", "Builders", "Leaders"];

function AnimatedNumber({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        let start = 0;
        const step = target / 40;
        const timer = setInterval(() => {
          start += step;
          if (start >= target) { setValue(target); clearInterval(timer); }
          else setValue(Math.round(start));
        }, 30);
        observer.disconnect();
      }
    });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);
  return <div ref={ref} className="inline">{value}{suffix}</div>;
}

function DemoGrid() {
  const blocks = [
    { start: 0, end: 8, color: "#1d4ed8" }, { start: 8, end: 9, color: "#ef4444" },
    { start: 9, end: 9.5, color: "#d97706" }, { start: 9.5, end: 13, color: "#16a34a" },
    { start: 13, end: 13.5, color: "#d97706" }, { start: 13.5, end: 17, color: "#16a34a" },
    { start: 17, end: 18, color: "#7c3aed" }, { start: 18, end: 19, color: "#db2777" },
    { start: 19, end: 20, color: "#d97706" }, { start: 20, end: 21, color: "#92400e" },
    { start: 21, end: 21.5, color: "#0891b2" }, { start: 21.5, end: 23, color: "#4338ca" },
    { start: 23, end: 24, color: "#1d4ed8" },
  ];
  return (
    <div className="space-y-2">
      {["Mon", "Tue", "Wed", "Thu", "Fri"].map((day, di) => (
        <div key={day} className="flex items-center gap-2">
          <div className="text-[9px] text-[#475569] font-mono-custom w-6">{day}</div>
          <div className="flex flex-1 h-5 rounded overflow-hidden">
            {blocks.map((b, i) => (
              <div key={i} className="h-full" style={{ width: `${((b.end - b.start) / 24) * 100}%`, backgroundColor: di % 2 === 0 ? b.color : b.color + "dd" }} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function LandingPage() {
  const { data: session } = useSession();
  const [activeAudience, setActiveAudience] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setActiveAudience((a) => (a + 1) % AUDIENCE.length), 2000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-screen bg-[#060810] overflow-x-hidden">
      <nav className="fixed top-0 left-0 right-0 z-50 h-14 glass border-b border-[#1a2035]">
        <div className="max-w-6xl mx-auto px-6 h-full flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#4f8ef7] to-[#2dd4bf] flex items-center justify-center">
              <span className="text-white text-xs font-bold font-display">R</span>
            </div>
            <span className="font-display font-bold text-sm text-white tracking-wide">Reflect360</span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-xs text-[#94a3b8]">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#rapp" className="hover:text-white transition-colors">RAPP</a>
            <a href="#audience" className="hover:text-white transition-colors">Who it's for</a>
          </div>
          <div className="flex items-center gap-2">
            {session ? (
              <Link href="/dashboard" className="flex items-center gap-1.5 text-xs bg-[#4f8ef7] hover:bg-[#3a7ae8] text-white px-4 py-2 rounded-lg transition-all font-medium font-display">
                Open Dashboard <ArrowRight size={12} />
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-xs text-[#94a3b8] hover:text-white transition-colors px-3 py-2">Login</Link>
                <Link href="/signup" className="text-xs bg-[#4f8ef7] hover:bg-[#3a7ae8] text-white px-4 py-2 rounded-lg transition-all font-medium font-display">Get Early Access</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative pt-32 pb-24 px-6 text-center overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-1/4 w-72 h-72 bg-[#4f8ef7] rounded-full opacity-[0.06] blur-3xl" />
          <div className="absolute top-32 right-1/4 w-56 h-56 bg-[#2dd4bf] rounded-full opacity-[0.05] blur-3xl" style={{ animationDelay: "1s" }} />
        </div>
        <div className="max-w-4xl mx-auto relative">
          <div className="inline-flex items-center gap-2 bg-[#0c0f1a] border border-[#1a2035] rounded-full px-4 py-1.5 mb-8">
            <div className="w-1.5 h-1.5 rounded-full bg-[#34d399] animate-pulse" />
            <span className="text-[10px] text-[#94a3b8] uppercase tracking-widest font-display">Life OS for Self-Awareness</span>
          </div>
          <h1 className="font-display font-black text-5xl md:text-7xl text-white leading-[1.05] tracking-tight mb-6">
            See Your Life<br />
            <span className="bg-gradient-to-r from-[#4f8ef7] via-[#2dd4bf] to-[#a78bfa] bg-clip-text text-transparent">Clearly.</span>
          </h1>
          <p className="text-[#94a3b8] text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-10">
            Track your time, understand your patterns, and measure how well you lived each day — with the RAPP alignment score.
          </p>
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Link href="/signup" className="group flex items-center gap-2 bg-[#4f8ef7] hover:bg-[#3a7ae8] text-white px-7 py-3.5 rounded-xl text-sm font-medium font-display transition-all shadow-lg shadow-[#4f8ef7]/20">
              Get Early Access <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <Link href="/dashboard" className="flex items-center gap-2 bg-[#0c0f1a] hover:bg-[#111520] border border-[#1a2035] text-[#94a3b8] hover:text-white px-7 py-3.5 rounded-xl text-sm transition-all">
              View Dashboard <ChevronRight size={14} />
            </Link>
          </div>
          <div className="mt-16 bg-[#0c0f1a] border border-[#1a2035] rounded-2xl p-6 text-left glow-blue max-w-2xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <div className="text-xs font-display font-bold text-white">Life Timeline</div>
                <div className="text-[10px] text-[#475569]">Week of Mar 17 — Mar 21</div>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-[#f87171]" />
                <div className="w-1.5 h-1.5 rounded-full bg-[#fbbf24]" />
                <div className="w-1.5 h-1.5 rounded-full bg-[#34d399]" />
              </div>
            </div>
            <DemoGrid />
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#1a2035]">
              <div className="flex gap-4">
                {[{ color: "#1d4ed8", l: "Sleep" }, { color: "#16a34a", l: "Work" }, { color: "#ef4444", l: "Exercise" }, { color: "#7c3aed", l: "Learning" }].map(c => (
                  <div key={c.l} className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: c.color }} />
                    <span className="text-[9px] text-[#475569]">{c.l}</span>
                  </div>
                ))}
              </div>
              <div className="text-[10px] font-mono-custom text-[#4f8ef7]">RAPP: 78</div>
            </div>
          </div>
        </div>
      </section>

      {/* PROBLEM */}
      <section className="py-20 px-6 border-t border-[#1a2035]">
        <div className="max-w-4xl mx-auto text-center">
          <div className="text-[10px] text-[#475569] uppercase tracking-widest font-display mb-4">The Problem</div>
          <h2 className="font-display font-bold text-3xl md:text-4xl text-white mb-6">You set goals without seeing<br /><span className="text-[#94a3b8]">how your time is actually spent.</span></h2>
          <p className="text-[#94a3b8] max-w-xl mx-auto leading-relaxed mb-12">Most people operate on assumptions. Reflect360 replaces assumption with clarity.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[{ before: "Overwhelmed", after: "Clear", icon: "😵" }, { before: "Distracted", after: "Intentional", icon: "🎯" }, { before: "Inconsistent", after: "Aligned", icon: "⚡" }].map((item) => (
              <div key={item.before} className="bg-[#0c0f1a] border border-[#1a2035] rounded-2xl p-5">
                <div className="text-2xl mb-3">{item.icon}</div>
                <div className="flex items-center gap-2 justify-center">
                  <span className="text-sm text-[#475569] line-through">{item.before}</span>
                  <ArrowRight size={12} className="text-[#4f8ef7]" />
                  <span className="text-sm text-white font-medium">{item.after}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="py-16 px-6 border-t border-[#1a2035] bg-[#0c0f1a]">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[{ value: 16, suffix: "+", label: "Activity Categories" }, { value: 4, suffix: "", label: "RAPP Pillars" }, { value: 100, suffix: "", label: "Alignment Score" }, { value: 365, suffix: "d", label: "Yearly Overview" }].map((s) => (
            <div key={s.label}>
              <div className="font-display font-black text-4xl text-white"><AnimatedNumber target={s.value} suffix={s.suffix} /></div>
              <div className="text-xs text-[#475569] mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-24 px-6 border-t border-[#1a2035]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <div className="text-[10px] text-[#475569] uppercase tracking-widest font-display mb-3">What's Inside</div>
            <h2 className="font-display font-bold text-3xl md:text-4xl text-white">Everything you need to understand yourself</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="bg-[#0c0f1a] border border-[#1a2035] rounded-2xl p-5 hover:border-[#2a3555] transition-all">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: f.color + "20" }}>
                  <f.icon size={16} style={{ color: f.color }} />
                </div>
                <h3 className="font-display font-bold text-sm text-white mb-2">{f.title}</h3>
                <p className="text-xs text-[#475569] leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RAPP */}
      <section id="rapp" className="py-24 px-6 border-t border-[#1a2035] bg-[#0c0f1a]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <div className="text-[10px] text-[#475569] uppercase tracking-widest font-display mb-3">Signature Feature</div>
            <h2 className="font-display font-bold text-3xl md:text-4xl text-white mb-4">The RAPP Alignment Score</h2>
            <p className="text-[#94a3b8] max-w-lg mx-auto">Measure not just activity — but alignment. A daily score out of 100 that answers not only what you did, but how well you lived.</p>
          </div>
          <div className="flex items-center justify-center gap-8 mb-12 flex-wrap">
            <div className="relative w-32 h-32">
              <svg viewBox="0 0 36 36" className="w-32 h-32 -rotate-90">
                <circle cx="18" cy="18" r="15" fill="none" stroke="#1a2035" strokeWidth="2" />
                <circle cx="18" cy="18" r="15" fill="none" stroke="#4f8ef7" strokeWidth="2" strokeDasharray="66 94" strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold font-display text-[#4f8ef7]">78</span>
                <span className="text-[9px] text-[#475569]">/ 100</span>
              </div>
            </div>
            <div>
              <div className="text-lg font-display font-bold text-white mb-3">Strong Alignment</div>
              <div className="space-y-2">
                {[{ name: "Relaxed", score: 19, max: 25, color: "#2dd4bf" }, { name: "Active Life", score: 21, max: 25, color: "#f87171" }, { name: "Positive Thinking", score: 22, max: 25, color: "#a78bfa" }, { name: "Protection", score: 16, max: 25, color: "#fbbf24" }].map((p) => (
                  <div key={p.name} className="flex items-center gap-3">
                    <span className="text-[11px] text-[#94a3b8] w-32">{p.name}</span>
                    <div className="flex-1 h-1.5 bg-[#1a2035] rounded-full overflow-hidden w-40">
                      <div className="h-full rounded-full" style={{ width: `${(p.score / p.max) * 100}%`, backgroundColor: p.color }} />
                    </div>
                    <span className="text-[11px] font-mono-custom text-[#475569]">{p.score}/{p.max}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {RAPP_PILLARS.map((p) => (
              <div key={p.name} className="bg-[#060810] border border-[#1a2035] rounded-2xl p-5 hover:border-[#2a3555] transition-all">
                <div className="text-2xl mb-3">{p.icon}</div>
                <div className="font-display font-bold text-sm mb-2" style={{ color: p.color }}>{p.name}</div>
                <p className="text-[11px] text-[#475569] leading-relaxed">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHO IT'S FOR */}
      <section id="audience" className="py-24 px-6 border-t border-[#1a2035]">
        <div className="max-w-4xl mx-auto text-center">
          <div className="text-[10px] text-[#475569] uppercase tracking-widest font-display mb-4">Built For</div>
          <h2 className="font-display font-bold text-3xl md:text-4xl text-white mb-4">People who want depth,<br />not just checkboxes.</h2>
          <div className="text-5xl md:text-6xl font-display font-black mb-12 h-20 flex items-center justify-center">
            <span className="bg-gradient-to-r from-[#4f8ef7] to-[#2dd4bf] bg-clip-text text-transparent">{AUDIENCE[activeAudience]}</span>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {AUDIENCE.map((a, i) => (
              <button key={a} onClick={() => setActiveAudience(i)} className={`px-4 py-1.5 rounded-full text-sm transition-all ${activeAudience === i ? "bg-[#4f8ef7] text-white" : "bg-[#0c0f1a] border border-[#1a2035] text-[#94a3b8] hover:text-white"}`}>{a}</button>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-24 px-6 border-t border-[#1a2035] bg-[#0c0f1a] relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[#4f8ef7] rounded-full opacity-[0.04] blur-3xl" />
        </div>
        <div className="max-w-2xl mx-auto text-center relative">
          <p className="text-[10px] text-[#475569] uppercase tracking-widest font-display mb-4">Begin</p>
          <h2 className="font-display font-black text-4xl md:text-5xl text-white mb-4 leading-tight">Your life deserves<br />to be seen clearly.</h2>
          <p className="text-[#94a3b8] mb-10 text-lg">Stop guessing. Start understanding. Live with intention.</p>
          <Link href="/signup" className="group inline-flex items-center gap-2 bg-gradient-to-r from-[#4f8ef7] to-[#2dd4bf] text-white px-8 py-4 rounded-xl text-sm font-medium font-display transition-all hover:opacity-90 shadow-xl shadow-[#4f8ef7]/20">
            Start Tracking Free <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
          <p className="text-[10px] text-[#2a3555] mt-4">No credit card. Free forever.</p>
        </div>
      </section>

      <footer className="py-8 px-6 border-t border-[#1a2035]">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-gradient-to-br from-[#4f8ef7] to-[#2dd4bf] flex items-center justify-center">
              <span className="text-white text-[8px] font-bold">R</span>
            </div>
            <span className="text-xs text-[#475569] font-display">Reflect360</span>
          </div>
          <p className="text-[10px] text-[#2a3555]">Track your time. Understand your patterns. Improve with clarity.</p>
        </div>
      </footer>
    </div>
  );
}
