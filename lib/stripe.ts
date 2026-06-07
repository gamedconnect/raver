import Stripe from "stripe";

let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
  if (!_stripe) {
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_placeholder", {
      apiVersion: "2026-05-27.dahlia",
      typescript: true,
    });
  }
  return _stripe;
}

// Keep named export for backwards compat — lazily resolved
export const stripe = new Proxy({} as Stripe, {
  get(_, prop) {
    return (getStripe() as any)[prop];
  },
});

export function formatPrice(cents: number, currency = "EUR") {
  return new Intl.NumberFormat("de-AT", {
    style: "currency",
    currency,
  }).format(cents / 100);
}
