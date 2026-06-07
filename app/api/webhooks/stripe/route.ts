import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/db";
import type Stripe from "stripe";

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature")!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const orderId = session.metadata?.orderId;
      if (!orderId) break;

      // Mark order as paid and confirm all tickets
      await db.$transaction(async (tx) => {
        const order = await tx.order.update({
          where: { id: orderId },
          data: {
            status: "PAID",
            stripePaymentIntentId: session.payment_intent as string,
          },
          include: { tickets: { include: { ticketType: true } } },
        });

        // Confirm tickets and update sold counts
        for (const ticket of order.tickets) {
          await tx.ticket.update({
            where: { id: ticket.id },
            data: { status: "CONFIRMED" },
          });
          await tx.ticketType.update({
            where: { id: ticket.ticketTypeId },
            data: { quantitySold: { increment: 1 } },
          });
        }
      });
      break;
    }

    case "charge.refunded": {
      const charge = event.data.object as Stripe.Charge;
      const paymentIntentId = charge.payment_intent as string;
      if (!paymentIntentId) break;

      const order = await db.order.findUnique({
        where: { stripePaymentIntentId: paymentIntentId },
        include: { tickets: true },
      });
      if (!order) break;

      const refundedAmount = charge.amount_refunded;
      const isFullRefund = refundedAmount >= order.totalInCents;

      await db.order.update({
        where: { id: order.id },
        data: {
          status: isFullRefund ? "REFUNDED" : "PARTIALLY_REFUNDED",
          refundedAmountInCents: refundedAmount,
        },
      });

      if (isFullRefund) {
        await db.ticket.updateMany({
          where: { orderId: order.id },
          data: { status: "REFUNDED" },
        });
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}
