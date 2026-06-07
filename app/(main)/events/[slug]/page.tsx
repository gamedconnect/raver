import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Calendar, Clock, MapPin, Users, Lock, ExternalLink, Shield, Music } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { formatEventDate, formatEventTime, formatPrice, getAvailability } from "@/lib/utils";
import { TicketPurchaseSection } from "@/components/tickets/ticket-purchase-section";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ slug: string }>;
}

async function getEvent(slug: string, userId?: string) {
  const event = await db.event.findUnique({
    where: { slug, status: "PUBLISHED" },
    include: {
      organizer: {
        select: {
          id: true, name: true, slug: true, logoUrl: true,
          instagramUrl: true, websiteUrl: true, status: true,
          description: true,
        },
      },
      genres: { include: { genre: true } },
      ticketTypes: { where: { isVisible: true }, orderBy: { priceInCents: "asc" } },
      lineupActs: { orderBy: [{ isHeadliner: "desc" }, { order: "asc" }] },
      mediaLinks: { orderBy: { order: "asc" } },
      _count: { select: { savedBy: true } },
    },
  });

  if (!event) return null;

  let locationRevealed = !event.locationHidden;
  if (!locationRevealed && userId) {
    const ticket = await db.ticket.findFirst({
      where: {
        userId,
        status: { in: ["CONFIRMED", "CHECKED_IN"] },
        ticketType: { eventId: event.id },
      },
    });
    locationRevealed = !!ticket;
  }
  if (!locationRevealed && event.locationRevealAt && new Date() >= event.locationRevealAt) {
    locationRevealed = true;
  }

  return { ...event, locationRevealed };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const session = await auth();
  const event = await getEvent(slug, session?.user?.id);
  if (!event) return { title: "Event nicht gefunden" };

  return {
    title: event.title,
    description: event.description?.slice(0, 160) ?? `${event.title} in ${event.city}`,
    openGraph: {
      images: event.posterUrl ? [event.posterUrl] : [],
    },
  };
}

const PLATFORM_ICONS: Record<string, string> = {
  instagram: "📸",
  youtube: "▶️",
  tiktok: "🎵",
  soundcloud: "🎧",
  spotify: "🎙️",
  flickr: "📷",
};

export default async function EventDetailPage({ params }: Props) {
  const { slug } = await params;
  const session = await auth();
  const event = await getEvent(slug, session?.user?.id);

  if (!event) notFound();

  const soldOut = event.ticketTypes.every((t) => t.quantitySold >= t.quantity);
  const cheapest = event.ticketTypes[0];

  return (
    <div className="min-h-screen">
      {/* Hero / Poster */}
      <div className="relative h-72 md:h-96 overflow-hidden">
        {event.posterUrl ? (
          <Image
            src={event.posterUrl}
            alt={event.title}
            fill
            className="object-cover"
            priority
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-neon/20 to-purple-900/40" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-black/40 to-transparent" />

        <div className="absolute bottom-6 left-0 right-0 px-4 max-w-5xl mx-auto">
          <div className="flex flex-wrap gap-2 mb-3">
            {event.genres.slice(0, 4).map(({ genre }) => (
              <Badge key={genre.id}>{genre.name}</Badge>
            ))}
            {event.locationHidden && (
              <Badge variant="warning">
                <Lock className="h-3 w-3 mr-1" /> Secret Location
              </Badge>
            )}
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white leading-tight">{event.title}</h1>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick facts */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <InfoTile icon={<Calendar className="h-4 w-4" />} label="Datum" value={formatEventDate(event.startAt)} />
              <InfoTile icon={<Clock className="h-4 w-4" />} label="Uhrzeit" value={
                event.doorsAt
                  ? `Einlass ${formatEventTime(event.doorsAt)}`
                  : formatEventTime(event.startAt)
              } />
              <InfoTile
                icon={<MapPin className="h-4 w-4" />}
                label="Location"
                value={
                  event.locationRevealed
                    ? (event.venueName || event.city)
                    : "Reveal nach Ticketkauf"
                }
              />
              {event.minAge && (
                <InfoTile icon={<Users className="h-4 w-4" />} label="Mindestalter" value={`${event.minAge}+`} />
              )}
            </div>

            {/* Location reveal notice */}
            {event.locationHidden && !event.locationRevealed && (
              <div className="rounded-xl border border-neon/30 bg-neon/5 p-4 flex items-center gap-3">
                <Lock className="h-5 w-5 text-neon shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-neon">Secret Location</p>
                  <p className="text-sm text-white/60">
                    Die genaue Adresse wird nach dem Ticketkauf freigeschaltet.
                  </p>
                </div>
              </div>
            )}

            {/* Description */}
            {event.description && (
              <div>
                <h2 className="text-xl font-bold mb-3">Über dieses Event</h2>
                <p className="text-white/70 leading-relaxed whitespace-pre-line">{event.description}</p>
              </div>
            )}

            {/* Lineup */}
            {event.lineupActs.length > 0 && (
              <div>
                <h2 className="text-xl font-bold mb-4">Line-up</h2>
                <div className="space-y-2">
                  {event.lineupActs.map((act) => (
                    <div key={act.id} className="flex items-center justify-between py-3 border-b border-white/10 last:border-0">
                      <div className="flex items-center gap-3">
                        <Music className="h-4 w-4 text-white/40" />
                        <div>
                          <span className={`font-semibold ${act.isHeadliner ? "text-neon text-lg" : "text-white"}`}>
                            {act.name}
                          </span>
                          {act.isHeadliner && <Badge className="ml-2 text-xs">Headliner</Badge>}
                        </div>
                      </div>
                      {act.stageTime && (
                        <span className="text-sm text-white/40">{formatEventTime(act.stageTime)}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Awareness */}
            {event.awareness && (
              <div className="rounded-xl border border-white/10 bg-surface p-5">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="h-4 w-4 text-green-400" />
                  <h3 className="font-semibold text-sm">Awareness & Sicherheit</h3>
                </div>
                <p className="text-sm text-white/60 leading-relaxed">{event.awareness}</p>
              </div>
            )}

            {/* Media / Rückblick */}
            {event.mediaLinks.length > 0 && (
              <div>
                <h2 className="text-xl font-bold mb-4">Rückblick vom Vorjahr</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {event.mediaLinks.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 rounded-lg border border-white/10 bg-surface p-3 hover:border-white/30 transition-colors"
                    >
                      <span className="text-2xl">{PLATFORM_ICONS[link.platform] ?? "🔗"}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{link.title ?? link.platform}</p>
                        <p className="text-xs text-white/40 capitalize">{link.platform} · externes Medium</p>
                      </div>
                      <ExternalLink className="h-4 w-4 text-white/30 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Organizer */}
            <div>
              <h2 className="text-xl font-bold mb-4">Veranstalter</h2>
              <Link href={`/organizer/${event.organizer.slug}`} className="flex items-center gap-4 rounded-xl border border-white/10 bg-surface p-4 hover:border-white/30 transition-colors">
                <div className="w-12 h-12 rounded-full bg-neon/10 flex items-center justify-center text-neon font-bold text-lg">
                  {event.organizer.name[0]}
                </div>
                <div>
                  <p className="font-semibold">{event.organizer.name}</p>
                  {event.organizer.description && (
                    <p className="text-sm text-white/50 line-clamp-1">{event.organizer.description}</p>
                  )}
                  {event.organizer.status === "VERIFIED" && (
                    <Badge variant="success" className="mt-1 text-xs">
                      <Shield className="h-2.5 w-2.5 mr-1" /> Verifiziert
                    </Badge>
                  )}
                </div>
              </Link>
            </div>
          </div>

          {/* Sidebar — Ticket purchase */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <TicketPurchaseSection
                event={event as any}
                soldOut={soldOut}
                cheapestPrice={cheapest?.priceInCents}
                currency={cheapest?.currency}
              />

              {/* Additional info */}
              <div className="mt-4 rounded-xl border border-white/10 bg-surface p-4 space-y-3 text-sm">
                {event.minAge && (
                  <div className="flex justify-between">
                    <span className="text-white/50">Mindestalter</span>
                    <span className="font-medium">{event.minAge}+</span>
                  </div>
                )}
                {event.dresscode && (
                  <div className="flex justify-between">
                    <span className="text-white/50">Dresscode</span>
                    <span className="font-medium">{event.dresscode}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-white/50">Genehmigt</span>
                  <span className={event.hasPermit ? "text-green-400" : "text-white/40"}>
                    {event.hasPermit ? "✓ Ja" : "—"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/50">Sicherheitskonzept</span>
                  <span className={event.hasSafetyConcept ? "text-green-400" : "text-white/40"}>
                    {event.hasSafetyConcept ? "✓ Vorhanden" : "—"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoTile({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-surface p-3">
      <div className="flex items-center gap-1.5 text-white/40 text-xs mb-1">
        {icon} {label}
      </div>
      <p className="font-semibold text-sm text-white">{value}</p>
    </div>
  );
}
