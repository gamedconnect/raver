import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatEventDate } from "@/lib/utils";
import { Plus, TrendingUp, Users, Ticket } from "lucide-react";

export const metadata = { title: "Veranstalter Dashboard" };

export default async function OrganizerDashboard() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const membership = await db.organizerMember.findFirst({
    where: { userId: session.user.id },
    select: { organizerId: true },
  });
  if (!membership) redirect("/organizer/register");

  const [events, ticketStats] = await Promise.all([
    db.event.findMany({
      where: { organizerId: membership.organizerId },
      orderBy: { startAt: "desc" },
      take: 5,
      include: { _count: { select: { plannerItems: true } }, ticketTypes: true },
    }),
    db.ticketType.aggregate({
      where: { event: { organizerId: membership.organizerId } },
      _sum: { quantitySold: true, quantity: true },
    }),
  ]);

  const totalRevenue = await db.order.aggregate({
    where: {
      status: "PAID",
      tickets: { some: { ticketType: { event: { organizerId: membership.organizerId } } } },
    },
    _sum: { totalInCents: true },
  });

  const stats = [
    { label: "Tickets verkauft", value: ticketStats._sum.quantitySold ?? 0, icon: <Ticket className="h-5 w-5" /> },
    { label: "Einnahmen (gesamt)", value: `€${((totalRevenue._sum.totalInCents ?? 0) / 100).toFixed(0)}`, icon: <TrendingUp className="h-5 w-5" /> },
    { label: "Planer-Einträge", value: events.reduce((s, e) => s + e._count.plannerItems, 0), icon: <Users className="h-5 w-5" /> },
    { label: "Events aktiv", value: events.filter(e => e.status === "PUBLISHED").length, icon: <TrendingUp className="h-5 w-5" /> },
  ];

  const STATUS_COLORS: Record<string, string> = {
    DRAFT: "secondary",
    PENDING_REVIEW: "warning",
    PUBLISHED: "success",
    CANCELLED: "destructive",
  };
  const STATUS_LABELS: Record<string, string> = {
    DRAFT: "Entwurf",
    PENDING_REVIEW: "In Prüfung",
    PUBLISHED: "Veröffentlicht",
    CANCELLED: "Abgesagt",
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black">Dashboard</h1>
        <Button asChild>
          <Link href="/organizer/events/new">
            <Plus className="h-4 w-4" /> Event erstellen
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-white/10 bg-surface p-4">
            <div className="text-neon mb-2">{stat.icon}</div>
            <div className="text-2xl font-black">{stat.value}</div>
            <div className="text-xs text-white/50 mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Recent events */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Deine Events</h2>
          <Button variant="outline" size="sm" asChild>
            <Link href="/organizer/events">Alle ansehen</Link>
          </Button>
        </div>

        {events.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-surface p-8 text-center text-white/40">
            <p className="mb-4">Noch keine Events erstellt.</p>
            <Button asChild>
              <Link href="/organizer/events/new"><Plus className="h-4 w-4" /> Erstes Event erstellen</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {events.map((event) => (
              <Link key={event.id} href={`/organizer/events/${event.id}`}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-surface p-4 hover:border-white/20 transition-colors">
                <div>
                  <p className="font-semibold">{event.title}</p>
                  <p className="text-sm text-white/50">{formatEventDate(event.startAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-white/40">
                    {event.ticketTypes.reduce((s, t) => s + t.quantitySold, 0)} /
                    {event.ticketTypes.reduce((s, t) => s + t.quantity, 0)} Tickets
                  </span>
                  <Badge variant={(STATUS_COLORS[event.status] ?? "secondary") as any}>
                    {STATUS_LABELS[event.status] ?? event.status}
                  </Badge>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
