import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { checkoutSchema } from "@/lib/validations";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Validation error" }, { status: 400 });
    }

    const { items, inviteCode } = parsed.data;

    // Validate all ticket types and check availability
    const ticketTypes = await db.ticketType.findMany({
      where: { id: { in: items.map((i) => i.ticketTypeId) } },
      include: { event: { select: { id: true, title: true, slug: true, startAt: true } } },
    });

    const lineItems: { price_data: any; quantity: number }[] = [];
    let totalInCents = 0;

    for (const item of items) {
      const tt = ticketTypes.find((t) => t.id === item.ticketTypeId);
      if (!tt) return NextResponse.json({ error: `Tickettyp nicht gefunden` }, { status: 400 });

      // Check invite code
      if (tt.inviteCode && tt.inviteCode !== inviteCode) {
        return NextResponse.json({ error: "Ungültiger Invite-Code" }, { status: 403 });
      }

      // Check sale window
      const now = new Date();
      if (tt.saleStartAt && now < tt.saleStartAt)
        return NextResponse.json({ error: `Vorverkauf beginnt noch nicht` }, { status: 400 });
      if (tt.saleEndAt && now > tt.saleEndAt)
        return NextResponse.json({ error: `Vorverkauf beendet` }, { status: 400 });

      // Check availability
      const available = tt.quantity - tt.quantitySold;
      if (item.quantity > available)
        return NextResponse.json({ error: `Nur noch ${available} Tickets verfügbar` }, { status: 409 });

      if (item.quantity > tt.maxPerOrder)
        return NextResponse.json({ error: `Max. ${tt.maxPerOrder} Tickets pro Bestellung` }, { status: 400 });

      lineItems.push({
        price_data: {
          currency: tt.currency.toLowerCase(),
          product_data: {
            name: `${tt.event.title} — ${tt.name}`,
            metadata: { ticketTypeId: tt.id, eventId: tt.event.id },
          },
          unit_amount: tt.priceInCents,
        },
        quantity: item.quantity,
      });

      totalInCents += tt.priceInCents * item.quantity;
    }

    // Create pending order
    const order = await db.order.create({
      data: {
        userId: session?.user?.id,
        totalInCents,
        currency: "EUR",
        status: "PENDING",
        tickets: {
          create: items.flatMap((item) =>
            Array.from({ length: item.quantity }, () => ({
              ticketTypeId: item.ticketTypeId,
              userId: session?.user?.id,
              status: "PENDING" as const,
            }))
          ),
        },
      },
    });

    // Create Stripe Checkout Session (SCA compliant)
    const stripeSession = await stripe.checkout.sessions.create({
      payment_method_types: ["card", "sepa_debit"],
      mode: "payment",
      line_items: lineItems,
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/cancel`,
      customer_email: session?.user?.email ?? undefined,
      metadata: { orderId: order.id },
      payment_intent_data: {
        metadata: { orderId: order.id },
      },
    });

    await db.order.update({
      where: { id: order.id },
      data: { stripeSessionId: stripeSession.id },
    });

    return NextResponse.json({ url: stripeSession.url });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Checkout fehlgeschlagen" }, { status: 500 });
  }
}
