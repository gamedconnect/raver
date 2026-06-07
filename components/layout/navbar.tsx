"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Radio, User, Calendar, Ticket, LogOut, Settings } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { isAdmin, isOrganizerRole } from "@/lib/utils";

const navLinks = [
  { href: "/events", label: "Events" },
  { href: "/festivals", label: "Festivals" },
  { href: "/calendar", label: "Kalender" },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const role = (session?.user as any)?.role;

  return (
    <nav className="fixed top-0 z-50 w-full border-b border-white/10 bg-black/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-black text-xl tracking-tight">
            <Radio className="h-6 w-6 text-neon" />
            <span className="text-white">Rave<span className="text-neon">Radar</span></span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-4 py-2 rounded-md text-sm font-medium transition-colors",
                  pathname.startsWith(link.href)
                    ? "text-neon bg-neon/10"
                    : "text-white/70 hover:text-white hover:bg-white/5"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {session ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 rounded-full border border-white/20 px-3 py-1.5 text-sm text-white hover:bg-white/10 transition-colors"
                >
                  <div className="h-6 w-6 rounded-full bg-neon/20 flex items-center justify-center">
                    <User className="h-3 w-3 text-neon" />
                  </div>
                  <span className="max-w-24 truncate">{session.user?.name?.split(" ")[0]}</span>
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-xl border border-white/10 bg-surface shadow-2xl">
                    <div className="p-1">
                      <Link href="/profile" onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-sm text-white/80 hover:bg-white/10 rounded-lg">
                        <User className="h-4 w-4" /> Mein Profil
                      </Link>
                      <Link href="/profile/tickets" onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-sm text-white/80 hover:bg-white/10 rounded-lg">
                        <Ticket className="h-4 w-4" /> Meine Tickets
                      </Link>
                      <Link href="/profile/planner" onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 text-sm text-white/80 hover:bg-white/10 rounded-lg">
                        <Calendar className="h-4 w-4" /> Planer
                      </Link>
                      {isOrganizerRole(role) && (
                        <Link href="/organizer" onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-white/80 hover:bg-white/10 rounded-lg">
                          <Settings className="h-4 w-4" /> Veranstalter
                        </Link>
                      )}
                      {isAdmin(role) && (
                        <Link href="/admin" onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 text-sm text-white/80 hover:bg-white/10 rounded-lg">
                          <Settings className="h-4 w-4" /> Admin
                        </Link>
                      )}
                      <hr className="my-1 border-white/10" />
                      <button
                        onClick={() => { setUserMenuOpen(false); signOut({ callbackUrl: "/" }); }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-lg"
                      >
                        <LogOut className="h-4 w-4" /> Abmelden
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/login">Anmelden</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href="/register">Registrieren</Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 text-white"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-black/95 px-4 py-4 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "block px-3 py-2 rounded-lg text-sm font-medium",
                pathname.startsWith(link.href)
                  ? "text-neon bg-neon/10"
                  : "text-white/70 hover:text-white"
              )}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 flex flex-col gap-2">
            {session ? (
              <>
                <Link href="/profile" onClick={() => setMobileOpen(false)}
                  className="block px-3 py-2 text-sm text-white/70">Profil</Link>
                <button onClick={() => signOut()} className="text-left px-3 py-2 text-sm text-red-400">
                  Abmelden
                </button>
              </>
            ) : (
              <>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/login">Anmelden</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href="/register">Registrieren</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
