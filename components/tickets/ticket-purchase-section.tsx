"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Plus, Minus, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatPrice, getAvailability } from "@/lib/utils";
import type { TicketType } from "@prisma/client";

interface Props {
  event: { id: string; title: string; ticketTypes: TicketType[] };
  soldOut: boolean;
  cheapestPrice?: number;
  currency?: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  EARLY_BIRD: "Early Bird",
  REGULAR: "Regular",
  LATE: "Late",
  VIP: "VIP",
  BACKSTAGE: "Backstage",
  GROUP: "Gruppe",
  FESTIVAL_PASS: "Festival Pass",
  SHUTTLE: "Shuttle",
  CAMPING: "Camping",
  GUEST_LIST: "Gästeliste",
};

export function TicketPurchaseSection({ event, soldOut, cheapestPrice, currency }: Props) {
  const { data: session } = useSession();
  const router = useRouter();
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeTickets = event.ticketTypes.filter((t) => {
    const now = new Date();
    const available = t.quantity - t.quantitySold;
    if (available <= 0) return false;
    if (t.saleStartAt && now < new Date(t.saleStartAt)) return false;
    if (t.saleEndAt && now > new Date(t.saleEndAt)) return false;
    return t.isVisible;
  });

  const total = Object.entries(quantities).reduce((sum, [id, qty]) => {
    const tt = event.ticketTypes.find((t) => t.id === id);
    return sum + (tt?.priceInCents ?? 0) * qty;
  }, 0);

  const hasItems = Object.values(quantities).some((q) => q > 0);

  const handleCheckout = async () => {
    if (!hasItems) return;
    setLoading(true);
    setError(null);

    try {
      const items = Object.entries(quantities)
        .filter(([, qty]) => qty > 0)
        .map(([ticketTypeId, quantity]) => ({ ticketTypeId, quantity }));

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, inviteCode: inviteCode || undefined }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Fehler beim Checkout");
        return;
      }

      window.location.href = data.url;
    } catch {
      setError("Netzwerkfehler. Bitte versuche es erneut.");
    } finally {
      setLoading(false);
    }
  };

  if (soldOut) {
    return (
      <div className="rounded-xl border border-white/10 bg-surface p-6 text-center">
        <p className="text-lg font-bold text-red-400 mb-2">Ausverkauft</p>
        <p className="text-sm text-white/50 mb-4">Alle Tickets sind vergriffen.</p>
        <Button variant="outline" className="w-full">Warteliste beitreten</Button>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-white/10 bg-surface p-5 space-y-4">
      <div className="flex items-baseline justify-between">
        <p className="font-bold text-lg">Tickets</p>
        {cheapestPrice !== undefined && (
          <p className="text-sm text-white/50">
            ab <span className="text-white font-bold">{formatPrice(cheapestPrice, currency)}</span>
          </p>
        )}
      </div>

      {activeTickets.length === 0 ? (
        <p className="text-sm text-white/50 text-center py-4">Kein Vorverkauf aktiv</p>
      ) : (
        <div className="space-y-3">
          {activeTickets.map((tt) => {
            const qty = quantities[tt.id] ?? 0;
            const available = tt.quantity - tt.quantitySold;
            const avail = getAvailability(tt.quantitySold, tt.quantity);

            return (
              <div key={tt.id} className="flex items-center justify-between py-3 border-b border-white/10 last:border-0">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{tt.name}</span>
                    <Badge variant="secondary" className="text-xs">{CATEGORY_LABELS[tt.category]}</Badge>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-sm text-white/40">{formatPrice(tt.priceInCents, tt.currency)}</span>
                    <span className={`text-xs ${avail.color}`}>{avail.label}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 ml-3">
                  <button
                    onClick={() => setQuantities((p) => ({ ...p, [tt.id]: Math.max(0, (p[tt.id] ?? 0) - 1) }))}
                    disabled={qty === 0}
                    className="w-7 h-7 rounded-full border border-white/20 flex items-center justify-center disabled:opacity-30 hover:border-white/40"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-6 text-center font-bold text-sm">{qty}</span>
                  <button
                    onClick={() => setQuantities((p) => ({ ...p, [tt.id]: Math.min(tt.maxPerOrder, Math.min(available, (p[tt.id] ?? 0) + 1)) }))}
                    disabled={qty >= Math.min(tt.maxPerOrder, available)}
                    className="w-7 h-7 rounded-full border border-white/20 flex items-center justify-center disabled:opacity-30 hover:border-white/40"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}

          {/* Invite code */}
          <input
            placeholder="Invite-Code (optional)"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-white/15 bg-white/5 text-white placeholder:text-white/30 focus:outline-none focus:border-neon/50"
          />
        </div>
      )}

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 rounded-lg px-3 py-2">{error}</p>
      )}

      {hasItems && (
        <div className="flex items-center justify-between text-sm border-t border-white/10 pt-3">
          <span className="text-white/60">Gesamt</span>
          <span className="font-bold text-lg">{formatPrice(total)}</span>
        </div>
      )}

      <Button
        className="w-full"
        size="lg"
        disabled={!hasItems}
        loading={loading}
        onClick={handleCheckout}
      >
        <ShoppingCart className="h-4 w-4" />
        {loading ? "Weiterleitung..." : "Ticket sichern"}
      </Button>

      <p className="text-xs text-white/30 text-center">
        Sicher bezahlen mit Karte oder SEPA · SCA-konform
      </p>
    </div>
  );
}
