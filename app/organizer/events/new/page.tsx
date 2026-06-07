"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

const GENRES = ["Techno", "House", "Drum & Bass", "Psytrance", "Hard Techno", "Industrial", "Ambient", "Electro", "Dub", "EBM"];
const FORMATS = [
  { value: "CLUB", label: "Club" },
  { value: "WAREHOUSE", label: "Warehouse" },
  { value: "OPEN_AIR", label: "Open Air" },
  { value: "FESTIVAL", label: "Festival" },
  { value: "BOAT_PARTY", label: "Boat Party" },
  { value: "ROOFTOP", label: "Rooftop" },
  { value: "GALLERY", label: "Gallery" },
  { value: "OTHER", label: "Sonstige" },
];

export default function NewEventPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);

  const [form, setForm] = useState({
    title: "",
    description: "",
    format: "CLUB",
    startAt: "",
    endAt: "",
    doorsAt: "",
    venueName: "",
    venueAddress: "",
    city: "",
    country: "AT",
    locationHidden: false,
    locationRevealAt: "",
    minAge: "",
    dresscode: "",
    awareness: "",
    hasPermit: false,
    hasSafetyConcept: false,
  });

  const set = (key: string, value: any) => setForm((p) => ({ ...p, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedGenres.length === 0) { setError("Bitte mindestens ein Genre wählen"); return; }
    setLoading(true);
    setError(null);

    const payload = {
      ...form,
      genres: selectedGenres,
      minAge: form.minAge ? parseInt(form.minAge) : undefined,
      endAt: form.endAt || undefined,
      doorsAt: form.doorsAt || undefined,
      locationRevealAt: form.locationRevealAt || undefined,
    };

    const res = await fetch("/api/organizer/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Fehler beim Erstellen");
      setLoading(false);
      return;
    }

    router.push("/organizer/events");
    router.refresh();
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-black mb-8">Neues Event erstellen</h1>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic info */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold border-b border-white/10 pb-2">Grundinformationen</h2>

          <div>
            <label className="block text-sm font-medium mb-1.5">Titel *</label>
            <Input required value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Eventname" />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Beschreibung</label>
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              rows={4}
              className="w-full rounded-md border border-white/20 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-neon resize-none"
              placeholder="Beschreibe dein Event..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Format *</label>
            <div className="flex flex-wrap gap-2">
              {FORMATS.map((f) => (
                <button key={f.value} type="button" onClick={() => set("format", f.value)}
                  className={`px-3 py-1.5 rounded-full text-sm border transition-all ${form.format === f.value ? "border-neon text-neon bg-neon/10" : "border-white/20 text-white/60 hover:border-white/40"}`}>
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Genres * (max. 5)</label>
            <div className="flex flex-wrap gap-2">
              {GENRES.map((g) => (
                <button key={g} type="button"
                  onClick={() => setSelectedGenres((p) =>
                    p.includes(g) ? p.filter((x) => x !== g) : p.length < 5 ? [...p, g] : p
                  )}
                  className={`px-3 py-1.5 rounded-full text-sm border transition-all ${selectedGenres.includes(g) ? "border-neon text-neon bg-neon/10" : "border-white/20 text-white/60 hover:border-white/40"}`}>
                  {g}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Date & Time */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold border-b border-white/10 pb-2">Datum & Uhrzeit</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Start *</label>
              <Input type="datetime-local" required value={form.startAt} onChange={(e) => set("startAt", e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Ende</label>
              <Input type="datetime-local" value={form.endAt} onChange={(e) => set("endAt", e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Einlass ab</label>
              <Input type="datetime-local" value={form.doorsAt} onChange={(e) => set("doorsAt", e.target.value)} />
            </div>
          </div>
        </section>

        {/* Location */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold border-b border-white/10 pb-2">Location</h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Veranstaltungsort</label>
              <Input value={form.venueName} onChange={(e) => set("venueName", e.target.value)} placeholder="Club / Halle" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Stadt *</label>
              <Input required value={form.city} onChange={(e) => set("city", e.target.value)} placeholder="Wien" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Adresse</label>
            <Input value={form.venueAddress} onChange={(e) => set("venueAddress", e.target.value)} placeholder="Straße, PLZ Stadt" />
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <div onClick={() => set("locationHidden", !form.locationHidden)}
              className={`w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${form.locationHidden ? "bg-neon border-neon" : "border-white/30"}`}>
              {form.locationHidden && <Check className="h-3 w-3 text-black" />}
            </div>
            <span className="text-sm">Secret Location — Adresse erst nach Ticketkauf sichtbar</span>
          </label>

          {form.locationHidden && (
            <div>
              <label className="block text-sm font-medium mb-1.5">Location Reveal Zeitpunkt (optional)</label>
              <Input type="datetime-local" value={form.locationRevealAt} onChange={(e) => set("locationRevealAt", e.target.value)} />
            </div>
          )}
        </section>

        {/* Details */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold border-b border-white/10 pb-2">Details & Compliance</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Mindestalter</label>
              <Input type="number" min="0" max="21" value={form.minAge} onChange={(e) => set("minAge", e.target.value)} placeholder="18" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Dresscode</label>
              <Input value={form.dresscode} onChange={(e) => set("dresscode", e.target.value)} placeholder="Optional" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Awareness & Sicherheitsinfo</label>
            <textarea
              value={form.awareness}
              onChange={(e) => set("awareness", e.target.value)}
              rows={3}
              className="w-full rounded-md border border-white/20 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-neon resize-none"
              placeholder="Awareness-Konzept, Notfallkontakte..."
            />
          </div>

          <div className="space-y-2">
            {[
              { key: "hasPermit", label: "Veranstaltung ist behördlich genehmigt" },
              { key: "hasSafetyConcept", label: "Sicherheitskonzept vorhanden" },
            ].map((item) => (
              <label key={item.key} className="flex items-center gap-3 cursor-pointer">
                <div onClick={() => set(item.key, !(form as any)[item.key])}
                  className={`w-5 h-5 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${(form as any)[item.key] ? "bg-neon border-neon" : "border-white/30"}`}>
                  {(form as any)[item.key] && <Check className="h-3 w-3 text-black" />}
                </div>
                <span className="text-sm">{item.label}</span>
              </label>
            ))}
          </div>
        </section>

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 rounded-lg px-3 py-2">{error}</p>
        )}

        <div className="flex gap-3">
          <Button type="submit" loading={loading}>Event zur Prüfung einreichen</Button>
          <Button type="button" variant="outline" onClick={() => router.back()}>Abbrechen</Button>
        </div>
      </form>
    </div>
  );
}
