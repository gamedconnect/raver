import { Suspense } from "react";
import { EventFilters } from "@/components/events/event-filters";
import { EventCard } from "@/components/events/event-card";
import { db } from "@/lib/db";
import type { EventWithRelations } from "@/types";
import type { Prisma } from "@prisma/client";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const metadata = {
  title: "Events entdecken",
  description: "Kuratierte Raves, Clubnächte und Festivals in Österreich und Europa.",
};

interface PageProps {
  searchParams: Promise<{
    city?: string;
    genre?: string;
    format?: string;
    search?: string;
    page?: string;
  }>;
}

async function getEvents(params: Awaited<PageProps["searchParams"]>): Promise<{
  events: EventWithRelations[];
  total: number;
  page: number;
}> {
  const page = Math.max(1, parseInt(params.page ?? "1"));
  const limit = 12;

  const where: Prisma.EventWhereInput = {
    status: "PUBLISHED",
    startAt: { gte: new Date() },
    ...(params.city && { city: { contains: params.city, mode: "insensitive" } }),
    ...(params.format && { format: params.format as any }),
    ...(params.genre && {
      genres: { some: { genre: { slug: params.genre.toLowerCase() } } },
    }),
    ...(params.search && {
      OR: [
        { title: { contains: params.search, mode: "insensitive" } },
        { venueName: { contains: params.search, mode: "insensitive" } },
        { lineupActs: { some: { name: { contains: params.search, mode: "insensitive" } } } },
      ],
    }),
  };

  const [events, total] = await Promise.all([
    db.event.findMany({
      where,
      include: {
        organizer: { select: { id: true, name: true, slug: true, logoUrl: true, status: true } },
        genres: { include: { genre: true } },
        ticketTypes: { where: { isVisible: true } },
        lineupActs: { take: 5 },
        mediaLinks: false,
        _count: { select: { savedBy: true } },
      },
      orderBy: { startAt: "asc" },
      skip: (page - 1) * limit,
      take: limit,
    }) as any,
    db.event.count({ where }),
  ]);

  return { events, total, page };
}

export default async function EventsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const { events, total, page } = await getEvents(params);
  const totalPages = Math.ceil(total / 12);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-black mb-2">Events entdecken</h1>
        <p className="text-white/50">{total} kuratierte Events gefunden</p>
      </div>

      <div className="mb-8">
        <Suspense>
          <EventFilters />
        </Suspense>
      </div>

      {events.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-12">
              {page > 1 && (
                <Button variant="outline" asChild>
                  <Link href={`/events?${new URLSearchParams({ ...params, page: String(page - 1) })}`}>
                    ← Zurück
                  </Link>
                </Button>
              )}
              <span className="px-4 py-2 text-sm text-white/50">
                Seite {page} von {totalPages}
              </span>
              {page < totalPages && (
                <Button variant="outline" asChild>
                  <Link href={`/events?${new URLSearchParams({ ...params, page: String(page + 1) })}`}>
                    Weiter →
                  </Link>
                </Button>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-24 text-white/40">
          <p className="text-xl font-semibold mb-2">Keine Events gefunden</p>
          <p className="text-sm">Versuche andere Filter oder schau später nochmal rein.</p>
          <Button variant="outline" className="mt-6" asChild>
            <Link href="/events">Filter zurücksetzen</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
