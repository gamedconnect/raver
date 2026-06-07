import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { eventQuerySchema } from "@/lib/validations";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const query = eventQuerySchema.safeParse({
      city: searchParams.get("city"),
      genre: searchParams.get("genre"),
      format: searchParams.get("format"),
      dateFrom: searchParams.get("dateFrom"),
      dateTo: searchParams.get("dateTo"),
      search: searchParams.get("search"),
      page: searchParams.get("page"),
      limit: searchParams.get("limit"),
    });

    if (!query.success) {
      return NextResponse.json({ error: "Invalid query" }, { status: 400 });
    }

    const { city, genre, format, dateFrom, dateTo, search, page, limit } = query.data;

    const where: Prisma.EventWhereInput = {
      status: "PUBLISHED",
      startAt: {
        gte: dateFrom ? new Date(dateFrom) : new Date(),
        ...(dateTo && { lte: new Date(dateTo) }),
      },
      ...(city && { city: { contains: city, mode: "insensitive" } }),
      ...(format && { format: format as any }),
      ...(genre && {
        genres: { some: { genre: { slug: genre.toLowerCase() } } },
      }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
          { venueName: { contains: search, mode: "insensitive" } },
          { lineupActs: { some: { name: { contains: search, mode: "insensitive" } } } },
        ],
      }),
    };

    const [events, total] = await Promise.all([
      db.event.findMany({
        where,
        include: {
          organizer: { select: { id: true, name: true, slug: true, logoUrl: true, status: true } },
          genres: { include: { genre: true } },
          ticketTypes: {
            where: { isVisible: true },
            select: { id: true, name: true, category: true, priceInCents: true, currency: true, quantity: true, quantitySold: true },
          },
          lineupActs: { orderBy: { order: "asc" }, take: 5 },
          mediaLinks: false,
          _count: { select: { savedBy: true } },
        },
        orderBy: { startAt: "asc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      db.event.count({ where }),
    ]);

    // Strip hidden location details for unauthenticated/non-ticket holders
    const safeEvents = events.map((e) => ({
      ...e,
      venueAddress: e.locationHidden ? null : e.venueAddress,
      lat: e.locationHidden ? null : e.lat,
      lng: e.locationHidden ? null : e.lng,
    }));

    return NextResponse.json({
      data: safeEvents,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
