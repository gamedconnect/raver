import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { isModerator } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Admin Dashboard" };

export default async function AdminDashboard() {
  const session = await auth();
  if (!isModerator((session?.user as any)?.role)) redirect("/");

  const [pendingEvents, pendingOrganizers, totalUsers, openReports] = await Promise.all([
    db.event.count({ where: { status: "PENDING_REVIEW" } }),
    db.organizer.count({ where: { status: "PENDING" } }),
    db.user.count({ where: { deletedAt: null } }),
    db.report.count({ where: { resolved: false } }),
  ]);

  const recentPending = await db.event.findMany({
    where: { status: "PENDING_REVIEW" },
    include: { organizer: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 8,
  });

  return (
    <div className="space-y-8 max-w-4xl">
      <h1 className="text-2xl font-black">Admin Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Events in Prüfung", value: pendingEvents, href: "/admin/events?status=PENDING_REVIEW", urgent: pendingEvents > 0 },
          { label: "Veranstalter pending", value: pendingOrganizers, href: "/admin/organizers?status=PENDING", urgent: pendingOrganizers > 0 },
          { label: "Gemeldete Inhalte", value: openReports, href: "/admin/reports", urgent: openReports > 0 },
          { label: "Registrierte Nutzer", value: totalUsers, href: "/admin/users", urgent: false },
        ].map((stat) => (
          <Link key={stat.label} href={stat.href}
            className={`rounded-xl border p-4 transition-colors hover:border-white/30 ${stat.urgent && stat.value > 0 ? "border-orange-500/40 bg-orange-500/5" : "border-white/10 bg-surface"}`}>
            <div className={`text-2xl font-black ${stat.urgent && stat.value > 0 ? "text-orange-400" : "text-white"}`}>
              {stat.value}
            </div>
            <div className="text-xs text-white/50 mt-1">{stat.label}</div>
          </Link>
        ))}
      </div>

      {/* Pending events review queue */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Events zur Freigabe</h2>
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/events?status=PENDING_REVIEW">Alle ansehen</Link>
          </Button>
        </div>

        {recentPending.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-surface p-6 text-center text-white/40 text-sm">
            Keine ausstehenden Events. ✓
          </div>
        ) : (
          <div className="space-y-2">
            {recentPending.map((event) => (
              <div key={event.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-surface p-4">
                <div>
                  <p className="font-semibold">{event.title}</p>
                  <p className="text-sm text-white/50">{event.organizer.name} · {event.city}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="warning">Prüfung</Badge>
                  <AdminEventActions eventId={event.id} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function AdminEventActions({ eventId }: { eventId: string }) {
  return (
    <div className="flex gap-2">
      <form action={async () => {
        "use server";
        await db.event.update({ where: { id: eventId }, data: { status: "PUBLISHED", publishedAt: new Date() } });
      }}>
        <button type="submit" className="px-3 py-1 text-xs rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-colors">
          Freigeben
        </button>
      </form>
      <form action={async () => {
        "use server";
        await db.event.update({ where: { id: eventId }, data: { status: "DRAFT" } });
      }}>
        <button type="submit" className="px-3 py-1 text-xs rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors">
          Ablehnen
        </button>
      </form>
    </div>
  );
}
