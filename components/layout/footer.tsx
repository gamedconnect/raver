import Link from "next/link";
import { Radio } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black mt-24">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2 font-black text-lg">
              <Radio className="h-5 w-5 text-neon" />
              <span>Rave<span className="text-neon">Radar</span></span>
            </Link>
            <p className="mt-3 text-sm text-white/50">
              Entdecke die besten Raves, bevor alle davon wissen.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-3">Entdecken</h3>
            <ul className="space-y-2 text-sm text-white/60">
              <li><Link href="/events" className="hover:text-white transition-colors">Events</Link></li>
              <li><Link href="/festivals" className="hover:text-white transition-colors">Festivals</Link></li>
              <li><Link href="/calendar" className="hover:text-white transition-colors">Kalender</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-3">Veranstalter</h3>
            <ul className="space-y-2 text-sm text-white/60">
              <li><Link href="/organizer" className="hover:text-white transition-colors">Portal</Link></li>
              <li><Link href="/organizer/register" className="hover:text-white transition-colors">Registrieren</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-white/40 mb-3">Legal</h3>
            <ul className="space-y-2 text-sm text-white/60">
              <li><Link href="/privacy" className="hover:text-white transition-colors">Datenschutz</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors">AGB</Link></li>
              <li><Link href="/imprint" className="hover:text-white transition-colors">Impressum</Link></li>
              <li><Link href="/cookies" className="hover:text-white transition-colors">Cookie-Einstellungen</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/30">
            © {new Date().getFullYear()} RaveRadar. Alle Rechte vorbehalten.
          </p>
          <p className="text-xs text-white/30">
            DSGVO-konform · Made in Austria 🇦🇹
          </p>
        </div>
      </div>
    </footer>
  );
}
