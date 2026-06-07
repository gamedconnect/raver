import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { createEventSchema } from "@/lib/validations";
import { slugify } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const membership = await db.organizerMember.findFirst({
    where: { userId: session.user.id },
    select: { organizerId: true },
  });
  if (!membership) return NextResponse.json({ error: "No organizer found" }, { status: 403 });

  const events = await db.event.findMany({
    where: { organizerId: membership.organizerId },
    include: {
      genres: { include: { genre: true } },
      ticketTypes: true,
      _count: { select: { plannerItems: true } },
    },
    orderBy: { startAt: "desc" },
  });

  return NextResponse.json(events);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const membership = await db.organizerMember.findFirst({
    where: {
      userId: session.user.id,
      role: { in: ["OWNER", "EVENT_MANAGER"] },
    },
  });
  if (!membership) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const parsed = createEventSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Validation error" }, { status: 400 });

  const { genres, ...data } = parsed.data;

  // Get or create genre records
  const genreRecords = await Promise.all(
    genres.map((name) =>
      db.genre.upsert({
        where: { slug: slugify(name) },
        create: { name, slug: slugify(name) },
        update: {},
      })
    )
  );

  const baseSlug = slugify(data.title);
  let slug = baseSlug;
  let counter = 0;
  while (await db.event.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${++counter}`;
  }

  const event = await db.event.create({
    data: {
      ...data,
      slug,
      organizerId: membership.organizerId,
      startAt: new Date(data.startAt),
      endAt: data.endAt ? new Date(data.endAt) : undefined,
      doorsAt: data.doorsAt ? new Date(data.doorsAt) : undefined,
      locationRevealAt: data.locationRevealAt ? new Date(data.locationRevealAt) : undefined,
      status: "PENDING_REVIEW",
      genres: {
        create: genreRecords.map((g) => ({ genreId: g.id })),
      },
    },
  });

  await db.auditLog.create({
    data: {
      userId: session.user.id,
      action: "EVENT_CREATED",
      entityType: "Event",
      entityId: event.id,
    },
  });

  return NextResponse.json(event, { status: 201 });
}
