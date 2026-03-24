"use client";
import { useSession } from "next-auth/react";
import { User, Bell, Shield, Eye } from "lucide-react";

export default function SettingsPage() {
  const { data: session } = useSession();
  return (
    <div className="p-6 min-h-screen max-w-2xl">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-700">Settings</h1>
        <p className="text-text-muted text-sm font-mono mt-0.5">Manage your Reflect360 account and preferences.</p>
      </div>
      <div className="space-y-5">
        <div className="bg-bg-card border border-bg-border rounded-xl p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-8 h-8 rounded-lg bg-brand-blue/20 flex items-center justify-center"><User className="w-4 h-4 text-brand-blue" /></div>
            <p className="font-display font-600">Profile</p>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-xs text-text-muted font-mono block mb-1">Name</label>
              <input defaultValue={session?.user?.name || ""} className="w-full bg-bg-elevated border border-bg-border rounded-lg px-3 py-2 text-sm text-text-primary" />
            </div>
            <div>
              <label className="text-xs text-text-muted font-mono block mb-1">Email</label>
              <input defaultValue={session?.user?.email || ""} disabled className="w-full bg-bg-base border border-bg-border rounded-lg px-3 py-2 text-sm text-text-muted cursor-not-allowed" />
            </div>
            <button className="px-4 py-2 bg-brand-blue text-white rounded-lg text-sm hover:bg-blue-500 transition-colors">Save Changes</button>
          </div>
        </div>
        <div className="bg-bg-card border border-bg-border rounded-xl p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-8 h-8 rounded-lg bg-brand-purple/20 flex items-center justify-center"><Eye className="w-4 h-4 text-brand-purple" /></div>
            <p className="font-display font-600">RAPP Preferences</p>
          </div>
          <p className="text-text-muted text-sm mb-4">Customize your ideal daily targets for more accurate RAPP scoring.</p>
          <div className="grid grid-cols-2 gap-4">
            {[{ label: "Ideal Sleep (hrs)", val: "8" }, { label: "Exercise Target (min)", val: "45" }, { label: "Meditation Target (min)", val: "20" }, { label: "Learning Target (min)", val: "60" }].map(f => (
              <div key={f.label}>
                <label className="text-xs text-text-muted font-mono block mb-1">{f.label}</label>
                <input type="number" defaultValue={f.val} className="w-full bg-bg-elevated border border-bg-border rounded-lg px-3 py-2 text-sm text-text-primary" />
              </div>
            ))}
          </div>
          <button className="mt-4 px-4 py-2 bg-brand-blue text-white rounded-lg text-sm hover:bg-blue-500 transition-colors">Save Preferences</button>
        </div>
        <div className="bg-bg-card border border-bg-border rounded-xl p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-lg bg-brand-red/20 flex items-center justify-center"><Shield className="w-4 h-4 text-brand-red" /></div>
            <p className="font-display font-600">Data & Privacy</p>
          </div>
          <p className="text-text-muted text-sm mb-4">Your data is stored locally in your database and never shared.</p>
          <button className="px-4 py-2 bg-brand-red/15 text-brand-red border border-brand-red/30 rounded-lg text-sm hover:bg-brand-red/25 transition-colors">Export All Data</button>
        </div>
      </div>
    </div>
  );
}
