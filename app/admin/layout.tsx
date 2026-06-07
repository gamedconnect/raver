import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { isAdmin, isModerator } from "@/lib/utils";
import { Navbar } from "@/components/layout/navbar";
import { LayoutDashboard, CalendarDays, Building2, Users, FileText } from "lucide-react";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  const role = (session?.user as any)?.role;

  if (!isModerator(role)) redirect("/");

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: <LayoutDashboard className="h-4 w-4" /> },
    { href: "/admin/events", label: "Events", icon: <CalendarDays className="h-4 w-4" /> },
    { href: "/admin/organizers", label: "Veranstalter", icon: <Building2 className="h-4 w-4" /> },
    { href: "/admin/users", label: "Nutzer", icon: <Users className="h-4 w-4" /> },
    { href: "/admin/reports", label: "Meldungen", icon: <FileText className="h-4 w-4" /> },
  ];

  return (
    <>
      <Navbar />
      <div className="flex pt-16 min-h-screen">
        <aside className="hidden md:flex w-56 flex-col border-r border-white/10 bg-surface fixed left-0 top-16 bottom-0">
          <div className="p-4 border-b border-white/10">
            <p className="text-xs text-white/40 uppercase tracking-widest mb-1">Admin</p>
            <p className="font-bold text-sm">{session?.user?.name}</p>
            <span className="text-xs text-neon">{role}</span>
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
