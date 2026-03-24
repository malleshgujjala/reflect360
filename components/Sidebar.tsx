"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { LayoutGrid, Activity, BarChart3, BookOpen, Settings, LogOut, Eye } from "lucide-react";

const NAV = [
  { href: "/dashboard", icon: LayoutGrid, label: "Time Grid" },
  { href: "/dashboard/rapp", icon: Activity, label: "RAPP Score" },
  { href: "/dashboard/analytics", icon: BarChart3, label: "Analytics" },
  { href: "/dashboard/reflections", icon: BookOpen, label: "Reflections" },
  { href: "/dashboard/settings", icon: Settings, label: "Settings" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <aside className="fixed left-0 top-0 h-screen w-60 bg-bg-card border-r border-bg-border flex flex-col z-40">
      <div className="px-5 py-5 border-b border-bg-border flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-brand-blue to-brand-purple flex items-center justify-center flex-shrink-0">
          <Eye className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="font-display font-700 text-sm leading-none">Reflect360</p>
          <p className="text-text-muted text-[10px] font-mono mt-0.5">Life OS</p>
        </div>
      </div>
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <p className="text-text-muted text-[10px] font-mono uppercase tracking-widest px-2 mb-3">Dashboard</p>
        {NAV.map(({ href, icon: Icon, label }) => {
          const active = pathname === href;
          return (
            <Link key={href} href={href} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm mb-1 transition-all ${
              active
                ? "bg-brand-blue/15 text-brand-blue border border-brand-blue/25"
                : "text-text-secondary hover:text-text-primary hover:bg-bg-elevated"
            }`}>
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="font-medium">{label}</span>
              {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-blue" />}
            </Link>
          );
        })}
      </nav>
      <div className="px-3 py-4 border-t border-bg-border">
        <div className="px-3 py-2 mb-2">
          <p className="text-text-primary text-sm font-medium truncate">{session?.user?.name || "User"}</p>
          <p className="text-text-muted text-xs truncate">{session?.user?.email}</p>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/" })}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-text-secondary hover:text-brand-red hover:bg-brand-red/10 transition-all w-full"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}
