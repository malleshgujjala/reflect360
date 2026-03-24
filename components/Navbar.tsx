"use client";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { LayoutGrid, BarChart3, Zap, LogOut, User } from "lucide-react";

export function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();

  const navLinks = [
    { href: "/dashboard", label: "Timeline", icon: LayoutGrid },
    { href: "/dashboard/rapp", label: "RAPP", icon: Zap },
    { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3 },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-14 glass border-b border-[#1a2035]">
      <div className="max-w-screen-xl mx-auto px-4 h-full flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#4f8ef7] to-[#2dd4bf] flex items-center justify-center">
            <span className="text-white text-xs font-bold font-display">R</span>
          </div>
          <span className="font-display font-bold text-sm tracking-wide text-white">Reflect360</span>
        </Link>

        {/* Nav links */}
        {session && (
          <div className="flex items-center gap-1">
            {navLinks.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                    active
                      ? "bg-[#1a2035] text-[#4f8ef7]"
                      : "text-[#94a3b8] hover:text-white hover:bg-[#111520]"
                  }`}
                >
                  <Icon size={13} />
                  {label}
                </Link>
              );
            })}
          </div>
        )}

        {/* User */}
        <div className="flex items-center gap-3">
          {session ? (
            <>
              <div className="flex items-center gap-2 text-xs text-[#94a3b8]">
                <User size={12} />
                <span className="hidden sm:block">{session.user.name || session.user.email}</span>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-[#94a3b8] hover:text-white hover:bg-[#111520] transition-all"
              >
                <LogOut size={13} />
                <span className="hidden sm:block">Sign out</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" className="text-xs text-[#94a3b8] hover:text-white transition-colors px-3 py-1.5">
                Login
              </Link>
              <Link href="/signup" className="text-xs bg-[#4f8ef7] hover:bg-[#3a7ae8] text-white px-3 py-1.5 rounded-lg transition-colors font-medium">
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
