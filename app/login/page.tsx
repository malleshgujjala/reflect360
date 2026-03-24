"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await signIn("credentials", { email, password, redirect: false });
    setLoading(false);
    if (res?.error) setError("Invalid email or password");
    else router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#060810] flex items-center justify-center px-4">
      {/* Background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#4f8ef7] rounded-full opacity-5 blur-3xl" />
      </div>

      <div className="w-full max-w-sm relative">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-6">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#4f8ef7] to-[#2dd4bf] flex items-center justify-center">
              <span className="text-white text-sm font-bold font-display">R</span>
            </div>
            <span className="font-display font-bold text-lg text-white">Reflect360</span>
          </Link>
          <h1 className="font-display font-bold text-2xl text-white mt-4">Welcome back</h1>
          <p className="text-[#94a3b8] text-sm mt-1">Sign in to continue your journey</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-[#94a3b8] mb-1.5 uppercase tracking-widest">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              placeholder="you@example.com" autoComplete="email"
              className="w-full bg-[#0c0f1a] border border-[#1a2035] text-white text-sm rounded-xl px-4 py-3 outline-none focus:border-[#4f8ef7] transition-colors placeholder-[#475569]" />
          </div>
          <div>
            <label className="block text-xs text-[#94a3b8] mb-1.5 uppercase tracking-widest">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
              placeholder="••••••••" autoComplete="current-password"
              className="w-full bg-[#0c0f1a] border border-[#1a2035] text-white text-sm rounded-xl px-4 py-3 outline-none focus:border-[#4f8ef7] transition-colors placeholder-[#475569]" />
          </div>

          {error && (
            <div className="bg-[#f87171]/10 border border-[#f87171]/20 rounded-xl px-4 py-3 text-xs text-[#f87171]">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading}
            className="w-full py-3 rounded-xl text-sm font-medium text-white bg-[#4f8ef7] hover:bg-[#3a7ae8] transition-all disabled:opacity-50 mt-2 font-display">
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="text-center text-xs text-[#475569] mt-6">
          No account?{" "}
          <Link href="/signup" className="text-[#4f8ef7] hover:text-[#7badf9] transition-colors">
            Create one free
          </Link>
        </p>

        {/* Demo hint */}
        <div className="mt-6 bg-[#0c0f1a] border border-[#1a2035] rounded-xl px-4 py-3 text-center">
          <p className="text-[10px] text-[#475569]">
            Try the demo: <span className="text-[#94a3b8] font-mono-custom">demo@reflect360.app</span> /{" "}
            <span className="text-[#94a3b8] font-mono-custom">demo1234</span>
          </p>
        </div>
      </div>
    </div>
  );
}
