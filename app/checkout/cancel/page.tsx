import Link from "next/link";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CheckoutCancelPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-6">
          <XCircle className="h-10 w-10 text-red-400" />
        </div>
        <h1 className="text-2xl font-black mb-3">Checkout abgebrochen</h1>
        <p className="text-white/60 mb-8">Deine Bestellung wurde nicht abgeschlossen. Keine Zahlung wurde durchgeführt.</p>
        <Button asChild>
          <Link href="/events">Zurück zu Events</Link>
        </Button>
      </div>
    </div>
  );
}
