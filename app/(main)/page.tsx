import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Zap, Shield, Calendar, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EventCard } from "@/components/events/event-card";
import { db } from "@/lib/db";
import type { EventWithRelations } from "@/types";

async function getFeaturedEvents(): Promise<EventWithRelations[]> {
  return db.event.findMany({
    where: { status: "PUBLISHED", startAt: { gte: new Date() } },
    include: {
      organizer: { select: { id: true, name: true, slug: true, logoUrl: true, status: true } },
      genres: { include: { genre: true } },
      ticketTypes: { where: { isVisible: true } },
      lineupActs: { take: 5, orderBy: [{ isHeadliner: "desc" }, { order: "asc" }] },
      mediaLinks: false,
      _count: { select: { savedBy: true } },
    },
    orderBy: { startAt: "asc" },
    take: 6,
  }) as any;
}

const CATEGORIES = [
  { label: "Dieses Wochenende", href: "/events?dateFrom=weekend", icon: "🎉" },
  { label: "Open Air", href: "/events?format=OPEN_AIR", icon: "🌿" },
  { label: "Warehouse", href: "/events?format=WAREHOUSE", icon: "🏭" },
  { label: "Festival Season", href: "/festivals", icon: "🎪" },
  { label: "Secret Location", href: "/events?hidden=true", icon: "🔒" },
  { label: "Hard Techno", href: "/events?genre=hard-techno", icon: "⚡" },
];

export default async function HomePage() {
  const events = await getFeaturedEvents();

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden px-4 py-24 md:py-40 text-center noise">
        <div className="absolute inset-0 bg-gradient-to-b from-neon/5 via-transparent to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(185,255,102,0.08)_0%,_transparent_70%)] pointer-events-none" />

        <div className="relative mx-auto max-w-4xl">
          <Badge variant="default" className="mb-6 text-xs uppercase tracking-widest">
            <Zap className="h-3 w-3 mr-1" /> Kuratierte Underground Events
          </Badge>

          <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-none mb-6">
            Entdecke die besten
            <br />
            <span className="text-neon">Raves</span>, bevor alle
            <br />
            davon wissen.
          </h1>

          <p className="text-lg md:text-xl text-white/60 mb-10 max-w-2xl mx-auto">
            Verifizierte Events, sichere Tickets, persönlicher Planer.
            Deine Anlaufstelle für elektronische Musik in Österreich & Europa.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link href="/events">
                Events entdecken <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/register">Kostenlos registrieren</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Category chips */}
      <section className="px-4 pb-12 max-w-7xl mx-auto">
        <div className="flex flex-wrap gap-3 justify-center">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.href}
              href={cat.href}
              className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/15 bg-surface hover:border-neon/40 hover:text-neon transition-all text-sm font-medium"
            >
              <span>{cat.icon}</span>
              {cat.label}
            </Link>
          ))}
        </div>
      </section>

      {/* Upcoming events */}
      <section className="px-4 pb-24 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-black">Upcoming Insider Raves</h2>
            <p className="text-white/50 mt-1">Verifizierte Events, sichere Tickets</p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/events">Alle ansehen <ArrowRight className="h-4 w-4 ml-1" /></Link>
          </Button>
        </div>

        <Suspense fallback={<EventGridSkeleton />}>
          {events.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 text-white/40">
              <p className="text-lg">Noch keine Events verfügbar.</p>
              <p className="text-sm mt-2">Bald gibt es hier kuratierte Insider-Events.</p>
            </div>
          )}
        </Suspense>
      </section>

      {/* USP section */}
      <section className="border-t border-white/10 bg-surface px-4 py-20">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-center text-2xl md:text-3xl font-black mb-12">
            Mehr als ein Ticketshop
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: <Shield className="h-6 w-6 text-neon" />,
                title: "Verifizierte Veranstalter",
                desc: "Jeder Veranstalter wird von unserem Team geprüft. Nur genehmigte, legale Events auf der Plattform.",
              },
              {
                icon: <Calendar className="h-6 w-6 text-neon" />,
                title: "Persönlicher Festival-Planer",
                desc: "Plane deinen kompletten Rave-Sommer: Timetable, Budget, Unterkunft, Freunde — alles an einem Ort.",
              },
              {
                icon: <MapPin className="h-6 w-6 text-neon" />,
                title: "Secret Location Reveal",
                desc: "Bei ausgewählten Events wird die genaue Location erst 24h vorher im Profil freigeschaltet.",
              },
            ].map((usp) => (
              <div key={usp.title} className="rounded-xl border border-white/10 p-6 space-y-3">
                <div className="w-10 h-10 rounded-lg bg-neon/10 flex items-center justify-center">
                  {usp.icon}
                </div>
                <h3 className="font-bold text-lg">{usp.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{usp.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA banner */}
      <section className="px-4 py-20 max-w-7xl mx-auto text-center">
        <div className="rounded-2xl border border-neon/20 bg-gradient-to-br from-neon/10 to-transparent p-12">
          <h2 className="text-3xl md:text-4xl font-black mb-4">
            Du bist Veranstalter?
          </h2>
          <p className="text-white/60 mb-8 max-w-xl mx-auto">
            Inseriere deine Events auf RaveRadar, verkaufe Tickets und erreiche die österreichische Underground-Szene.
          </p>
          <Button size="lg" asChild>
            <Link href="/organizer/register">
              Veranstalter werden <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

function EventGridSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-white/10 bg-surface animate-pulse">
          <div className="aspect-[4/3] bg-white/5 rounded-t-xl" />
          <div className="p-4 space-y-3">
            <div className="h-4 bg-white/5 rounded w-1/3" />
            <div className="h-5 bg-white/5 rounded w-4/5" />
            <div className="h-4 bg-white/5 rounded w-2/3" />
            <div className="h-10 bg-white/5 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}
