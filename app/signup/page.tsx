"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) { setError("Password must be at least 8 characters"); return; }
    setLoading(true);
    const res = await fetch("/api/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error || "Something went wrong"); setLoading(false); return; }
    await signIn("credentials", { email, password, redirect: false });
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#060810] flex items-center justify-center px-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#2dd4bf] rounded-full opacity-5 blur-3xl" />
      </div>

      <div className="w-full max-w-sm relative">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#4f8ef7] to-[#2dd4bf] flex items-center justify-center">
              <span className="text-white text-sm font-bold font-display">R</span>
            </div>
            <span className="font-display font-bold text-lg text-white">Reflect360</span>
          </Link>
          <h1 className="font-display font-bold text-2xl text-white mt-6">Start seeing clearly</h1>
          <p className="text-[#94a3b8] text-sm mt-1">Create your free account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-[#94a3b8] mb-1.5 uppercase tracking-widest">Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required
              placeholder="Your name"
              className="w-full bg-[#0c0f1a] border border-[#1a2035] text-white text-sm rounded-xl px-4 py-3 outline-none focus:border-[#2dd4bf] transition-colors placeholder-[#475569]" />
          </div>
          <div>
            <label className="block text-xs text-[#94a3b8] mb-1.5 uppercase tracking-widest">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              placeholder="you@example.com" autoComplete="email"
              className="w-full bg-[#0c0f1a] border border-[#1a2035] text-white text-sm rounded-xl px-4 py-3 outline-none focus:border-[#2dd4bf] transition-colors placeholder-[#475569]" />
          </div>
          <div>
            <label className="block text-xs text-[#94a3b8] mb-1.5 uppercase tracking-widest">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
              placeholder="Min. 8 characters" autoComplete="new-password"
              className="w-full bg-[#0c0f1a] border border-[#1a2035] text-white text-sm rounded-xl px-4 py-3 outline-none focus:border-[#2dd4bf] transition-colors placeholder-[#475569]" />
          </div>

          {error && (
            <div className="bg-[#f87171]/10 border border-[#f87171]/20 rounded-xl px-4 py-3 text-xs text-[#f87171]">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading}
            className="w-full py-3 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-[#4f8ef7] to-[#2dd4bf] hover:opacity-90 transition-all disabled:opacity-50 font-display mt-2">
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="text-center text-xs text-[#475569] mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-[#4f8ef7] hover:text-[#7badf9] transition-colors">Sign in</Link>
        </p>

        <p className="text-center text-[10px] text-[#1a2035] mt-4">
          Free forever. No credit card required.
        </p>
      </div>
    </div>
  );
}
