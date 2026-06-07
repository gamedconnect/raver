import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const session = await auth();

    const event = await db.event.findUnique({
      where: { slug, status: "PUBLISHED" },
      include: {
        organizer: {
          select: {
            id: true, name: true, slug: true, logoUrl: true,
            instagramUrl: true, websiteUrl: true, status: true,
          },
        },
        genres: { include: { genre: true } },
        ticketTypes: {
          where: { isVisible: true },
          orderBy: { priceInCents: "asc" },
        },
        lineupActs: { orderBy: [{ isHeadliner: "desc" }, { order: "asc" }] },
        mediaLinks: { orderBy: { order: "asc" } },
        _count: { select: { savedBy: true } },
      },
    });

    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // Check if the requesting user has a ticket (location reveal)
    let userHasTicket = false;
    if (session?.user?.id) {
      const ticket = await db.ticket.findFirst({
        where: {
          userId: session.user.id,
          status: { in: ["CONFIRMED", "CHECKED_IN"] },
          ticketType: { eventId: event.id },
        },
      });
      userHasTicket = !!ticket;
    }

    const shouldRevealLocation =
      !event.locationHidden ||
      userHasTicket ||
      (event.locationRevealAt && new Date() >= event.locationRevealAt);

    return NextResponse.json({
      ...event,
      venueAddress: shouldRevealLocation ? event.venueAddress : null,
      lat: shouldRevealLocation ? event.lat : null,
      lng: shouldRevealLocation ? event.lng : null,
      locationRevealed: shouldRevealLocation,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
