import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { Navbar } from "@/components/layout/navbar";
import { isOrganizerRole } from "@/lib/utils";
import { LayoutDashboard, CalendarDays, Ticket, BarChart3, Settings } from "lucide-react";

export default async function OrganizerLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/organizer");

  const role = (session.user as any).role;
  if (!isOrganizerRole(role)) redirect("/");

  const membership = await db.organizerMember.findFirst({
    where: { userId: session.user.id },
    include: { organizer: { select: { name: true, status: true } } },
  });

  if (!membership) redirect("/organizer/register");

  const navItems = [
    { href: "/organizer", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
    { href: "/organizer/events", label: "Events", icon: <CalendarDays className="h-4 w-4" /> },
    { href: "/organizer/tickets", label: "Tickets", icon: <Ticket className="h-4 w-4" /> },
    { href: "/organizer/analytics", label: "Analytics", icon: <BarChart3 className="h-4 w-4" /> },
    { href: "/organizer/settings", label: "Einstellungen", icon: <Settings className="h-4 w-4" /> },
  ];

  return (
    <>
      <Navbar />
      <div className="flex pt-16 min-h-screen">
        {/* Sidebar */}
        <aside className="hidden md:flex w-56 flex-col border-r border-white/10 bg-surface fixed left-0 top-16 bottom-0">
          <div className="p-4 border-b border-white/10">
            <p className="text-xs text-white/40 uppercase tracking-widest mb-1">Veranstalter</p>
            <p className="font-bold truncate">{membership.organizer.name}</p>
            {membership.organizer.status === "VERIFIED" && (
              <span className="text-xs text-green-400">✓ Verifiziert</span>
            )}
            {membership.organizer.status === "PENDING" && (
              <span className="text-xs text-orange-400">⏳ Prüfung ausstehend</span>
            )}
          </div>
          <nav className="flex-1 p-3 space-y-1">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-white/70 hover:text-white hover:bg-white/10 transition-colors">
                {item.icon} {item.label}
              </Link>
            ))}
          </nav>
        </aside>

        <main className="flex-1 md:ml-56 p-6">{children}</main>
      </div>
    </>
  );
}
