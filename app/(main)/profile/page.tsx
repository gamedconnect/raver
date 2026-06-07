import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatEventDate } from "@/lib/utils";
import { Calendar, Ticket, BookmarkCheck, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const STATUS_LABELS: Record<string, string> = {
  MAYBE: "Vielleicht",
  GOING: "Gehe hin",
  TICKET_BOUGHT: "Ticket gekauft",
};
const STATUS_COLORS: Record<string, string> = {
  MAYBE: "secondary",
  GOING: "default",
  TICKET_BOUGHT: "success",
};

export const metadata = { title: "Mein Profil" };

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/profile");

  const [plannerItems, recentTickets] = await Promise.all([
    db.plannerItem.findMany({
      where: { userId: session.user.id },
      include: {
        event: {
          select: { id: true, title: true, slug: true, startAt: true, city: true, posterUrl: true },
        },
      },
      orderBy: { event: { startAt: "asc" } },
      take: 10,
    }),
    db.ticket.findMany({
      where: { userId: session.user.id, status: { in: ["CONFIRMED", "CHECKED_IN"] } },
      include: {
        ticketType: {
          include: {
            event: { select: { id: true, title: true, slug: true, startAt: true, city: true } },
          },
        },
        order: { select: { id: true, status: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const upcoming = plannerItems.filter((p) => new Date(p.event.startAt) > new Date());

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="flex items-center gap-4 mb-10">
        <div className="w-16 h-16 rounded-full bg-neon/20 flex items-center justify-center text-2xl font-black text-neon">
          {session.user.name?.[0] ?? "?"}
        </div>
        <div>
          <h1 className="text-2xl font-black">{session.user.name}</h1>
          <p className="text-white/50 text-sm">{session.user.email}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
        {[
          { icon: <BookmarkCheck className="h-5 w-5" />, value: plannerItems.length, label: "Gemerkt" },
          { icon: <Calendar className="h-5 w-5" />, value: upcoming.length, label: "Upcoming" },
          { icon: <Ticket className="h-5 w-5" />, value: recentTickets.length, label: "Tickets" },
          { icon: <Clock className="h-5 w-5" />, value: plannerItems.filter(p => p.status === "GOING").length, label: "Gehe hin" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-white/10 bg-surface p-4 text-center">
            <div className="flex justify-center text-neon mb-2">{stat.icon}</div>
            <div className="text-2xl font-black">{stat.value}</div>
            <div className="text-xs text-white/50 mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Festival Planner */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Mein Festival-Planer</h2>
          <Button variant="outline" size="sm" asChild>
            <Link href="/events">Events entdecken</Link>
          </Button>
        </div>

        {upcoming.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-surface p-8 text-center text-white/40">
            <p className="mb-3">Noch keine Events gemerkt.</p>
            <Button asChild size="sm">
              <Link href="/events">Events entdecken</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {upcoming.map((item) => (
              <div key={item.id} className="flex items-center gap-4 rounded-xl border border-white/10 bg-surface p-4 hover:border-white/20 transition-colors">
                <div className="w-12 h-12 rounded-lg bg-neon/10 flex items-center justify-center shrink-0">
                  <Calendar className="h-5 w-5 text-neon" />
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/events/${item.event.slug}`} className="font-semibold hover:text-neon transition-colors line-clamp-1">
                    {item.event.title}
                  </Link>
                  <p className="text-sm text-white/50">
                    {formatEventDate(item.event.startAt)} · {item.event.city}
                  </p>
                </div>
                <Badge variant={(STATUS_COLORS[item.status] ?? "secondary") as any}>
                  {STATUS_LABELS[item.status]}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent tickets */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Meine Tickets</h2>
          <Button variant="outline" size="sm" asChild>
            <Link href="/profile/tickets">Alle ansehen</Link>
          </Button>
        </div>

        {recentTickets.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-surface p-6 text-center text-white/40 text-sm">
            Noch keine Tickets gekauft.
          </div>
        ) : (
          <div className="space-y-3">
            {recentTickets.map((ticket) => (
              <Link key={ticket.id} href={`/events/${ticket.ticketType.event.slug}`}
                className="flex items-center gap-4 rounded-xl border border-white/10 bg-surface p-4 hover:border-white/20 transition-colors">
                <Ticket className="h-5 w-5 text-neon shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium line-clamp-1">{ticket.ticketType.event.title}</p>
                  <p className="text-sm text-white/50">
                    {ticket.ticketType.name} · {formatEventDate(ticket.ticketType.event.startAt)}
                  </p>
                </div>
                <Badge variant={ticket.status === "CHECKED_IN" ? "secondary" : "success"}>
                  {ticket.status === "CHECKED_IN" ? "Eingecheckt" : "Bestätigt"}
                </Badge>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
