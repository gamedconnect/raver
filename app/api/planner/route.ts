import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const plannerSchema = z.object({
  eventId: z.string(),
  status: z.enum(["MAYBE", "GOING", "TICKET_BOUGHT"]).optional(),
  action: z.enum(["save", "unsave", "upsert"]),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const items = await db.plannerItem.findMany({
    where: { userId: session.user.id },
    include: {
      event: {
        select: {
          id: true, title: true, slug: true, startAt: true,
          city: true, posterUrl: true, locationHidden: true,
        },
      },
    },
    orderBy: { event: { startAt: "asc" } },
  });

  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = plannerSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const { eventId, status, action } = parsed.data;

  if (action === "unsave") {
    await db.plannerItem.deleteMany({
      where: { userId: session.user.id, eventId },
    });
    return NextResponse.json({ success: true });
  }

  const item = await db.plannerItem.upsert({
    where: { userId_eventId: { userId: session.user.id, eventId } },
    create: { userId: session.user.id, eventId, status: status ?? "MAYBE" },
    update: { status: status ?? "MAYBE" },
  });

  return NextResponse.json(item);
}
