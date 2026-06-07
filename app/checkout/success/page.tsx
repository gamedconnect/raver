import Link from "next/link";
import { CheckCircle, Ticket, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CheckoutSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="h-10 w-10 text-green-400" />
        </div>
        <h1 className="text-3xl font-black mb-3">Ticket gesichert! 🎉</h1>
        <p className="text-white/60 mb-8">
          Deine Bestellung wurde bestätigt. Du erhältst dein QR-Code-Ticket per E-Mail und findest es in deinem Profil.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild>
            <Link href="/profile/tickets">
              <Ticket className="h-4 w-4" /> Meine Tickets
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/events">
              <Calendar className="h-4 w-4" /> Mehr Events
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
