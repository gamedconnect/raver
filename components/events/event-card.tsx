"use client";

import Link from "next/link";
import Image from "next/image";
import { MapPin, Calendar, Lock, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatEventDate, formatEventTime, formatPrice, getAvailability } from "@/lib/utils";
import type { EventWithRelations } from "@/types";

interface EventCardProps {
  event: EventWithRelations;
  variant?: "default" | "featured";
}

const FORMAT_LABELS: Record<string, string> = {
  CLUB: "Club",
  WAREHOUSE: "Warehouse",
  OPEN_AIR: "Open Air",
  FESTIVAL: "Festival",
  BOAT_PARTY: "Boat Party",
  ROOFTOP: "Rooftop",
  GALLERY: "Gallery",
  OTHER: "Event",
};

export function EventCard({ event, variant = "default" }: EventCardProps) {
  const cheapestTicket = event.ticketTypes
    .filter((t) => t.isVisible && t.quantitySold < t.quantity)
    .sort((a, b) => a.priceInCents - b.priceInCents)[0];

  const soldOut = event.ticketTypes.every((t) => t.quantitySold >= t.quantity);

  const isFeatured = variant === "featured";

  return (
    <Link href={`/events/${event.slug}`} className="group block">
      <article className={`relative overflow-hidden rounded-xl border border-white/10 bg-surface transition-all duration-300 hover:border-neon/40 hover:shadow-neon/10 hover:shadow-lg ${isFeatured ? "md:flex" : ""}`}>
        {/* Poster */}
        <div className={`relative overflow-hidden bg-black/40 ${isFeatured ? "md:w-80 md:shrink-0" : "aspect-[4/3]"}`}>
          {event.posterUrl ? (
            <Image
              src={event.posterUrl}
              alt={event.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes={isFeatured ? "320px" : "(max-width: 768px) 100vw, 33vw"}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-neon/20 to-purple-900/40">
              <div className="text-center">
                <div className="text-4xl font-black text-white/20">{FORMAT_LABELS[event.format]}</div>
              </div>
            </div>
          )}

          {/* Overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          {/* Format badge */}
          <div className="absolute top-3 left-3">
            <Badge variant="secondary" className="bg-black/60 backdrop-blur-sm">
              {FORMAT_LABELS[event.format]}
            </Badge>
          </div>

          {event.locationHidden && (
            <div className="absolute top-3 right-3">
              <Badge className="bg-black/60 backdrop-blur-sm border-neon/40 text-neon">
                <Lock className="h-3 w-3 mr-1" /> Secret Location
              </Badge>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4 flex flex-col gap-3">
          {/* Genres */}
          <div className="flex flex-wrap gap-1">
            {event.genres.slice(0, 3).map(({ genre }) => (
              <Badge key={genre.id} variant="default" className="text-xs">
                {genre.name}
              </Badge>
            ))}
          </div>

          {/* Title */}
          <h3 className="font-bold text-white leading-tight line-clamp-2 group-hover:text-neon transition-colors">
            {event.title}
          </h3>

          {/* Meta */}
          <div className="space-y-1.5 text-sm text-white/60">
            <div className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 shrink-0" />
              <span>{formatEventDate(event.startAt)}</span>
              {event.doorsAt && (
                <span className="text-white/40">· <Clock className="h-3 w-3 inline" /> {formatEventTime(event.doorsAt)}</span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span>
                {event.locationHidden ? "Location wird nach Ticketkauf enthüllt" : (event.venueName || event.city)}
                {!event.locationHidden && ` · ${event.city}`}
              </span>
            </div>
          </div>

          {/* Organizer */}
          <p className="text-xs text-white/40">{event.organizer.name}</p>

          {/* Footer */}
          <div className="flex items-center justify-between mt-1 pt-3 border-t border-white/10">
            {soldOut ? (
              <span className="text-sm font-semibold text-red-400">Ausverkauft</span>
            ) : cheapestTicket ? (
              <div>
                <span className="text-xs text-white/50">ab </span>
                <span className="text-base font-bold text-white">
                  {formatPrice(cheapestTicket.priceInCents, cheapestTicket.currency)}
                </span>
              </div>
            ) : (
              <span className="text-sm text-white/40">Kostenlos</span>
            )}

            <Button size="sm" variant={soldOut ? "outline" : "default"} className="text-xs">
              {soldOut ? "Warteliste" : "Ticket sichern"}
            </Button>
          </div>
        </div>
      </article>
    </Link>
  );
}
