import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { isAdmin, isModerator } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const session = await auth();
  const role = (session?.user as any)?.role;
  if (!isModerator(role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = req.nextUrl;
  const status = searchParams.get("status");

  const events = await db.event.findMany({
    where: status ? { status: status as any } : {},
    include: {
      organizer: { select: { id: true, name: true, slug: true } },
      genres: { include: { genre: true } },
      _count: { select: { ticketTypes: true, plannerItems: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json(events);
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  const role = (session?.user as any)?.role;
  if (!isModerator(role)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { eventId, status, reason } = await req.json();
  if (!eventId || !status) return NextResponse.json({ error: "Missing fields" }, { status: 400 });

  const event = await db.event.update({
    where: { id: eventId },
    data: {
      status,
      ...(status === "PUBLISHED" && { publishedAt: new Date() }),
    },
  });

  await db.auditLog.create({
    data: {
      userId: session!.user!.id,
      action: `EVENT_${status}`,
      entityType: "Event",
      entityId: eventId,
      details: reason ? { reason } : undefined,
    },
  });

  return NextResponse.json(event);
}
