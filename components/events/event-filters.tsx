"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const GENRES = ["Techno", "House", "Drum & Bass", "Psytrance", "Hard Techno", "Industrial", "Ambient", "Electro"];
const FORMATS = [
  { value: "CLUB", label: "Club" },
  { value: "WAREHOUSE", label: "Warehouse" },
  { value: "OPEN_AIR", label: "Open Air" },
  { value: "FESTIVAL", label: "Festival" },
];
const CITIES = ["Wien", "Graz", "Linz", "Salzburg", "Berlin", "Amsterdam"];

export function EventFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [expanded, setExpanded] = useState(false);

  const createQueryString = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null) {
          params.delete(key);
        } else {
          params.set(key, value);
        }
        params.delete("page");
      }
      return params.toString();
    },
    [searchParams]
  );

  const setFilter = (key: string, value: string | null) => {
    router.push(`${pathname}?${createQueryString({ [key]: value })}`);
  };

  const toggleFilter = (key: string, value: string) => {
    const current = searchParams.get(key);
    setFilter(key, current === value ? null : value);
  };

  const clearAll = () => router.push(pathname);

  const activeCount = ["city", "genre", "format", "search"].filter(
    (k) => searchParams.get(k)
  ).length;

  return (
    <div className="space-y-4">
      {/* Search bar + toggle */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/40" />
          <Input
            placeholder="Events, Artists, Locations suchen..."
            className="pl-10"
            defaultValue={searchParams.get("search") ?? ""}
            onChange={(e) => {
              const val = e.target.value;
              if (val.length === 0 || val.length > 2) {
                setFilter("search", val || null);
              }
            }}
          />
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={() => setExpanded(!expanded)}
          className={cn(activeCount > 0 && "border-neon/50 text-neon")}
        >
          <SlidersHorizontal className="h-4 w-4" />
        </Button>
        {activeCount > 0 && (
          <Button variant="ghost" size="sm" onClick={clearAll} className="text-white/50 hover:text-white">
            <X className="h-4 w-4 mr-1" />
            Zurücksetzen
          </Button>
        )}
      </div>

      {/* Active filters */}
      {activeCount > 0 && (
        <div className="flex flex-wrap gap-2">
          {["city", "genre", "format"].map((key) => {
            const val = searchParams.get(key);
            if (!val) return null;
            return (
              <Badge key={key} variant="default" className="cursor-pointer" onClick={() => setFilter(key, null)}>
                {val} <X className="h-3 w-3 ml-1" />
              </Badge>
            );
          })}
        </div>
      )}

      {/* Expanded filters */}
      {expanded && (
        <div className="rounded-xl border border-white/10 bg-surface p-4 space-y-4">
          {/* City */}
          <div>
            <p className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-2">Stadt</p>
            <div className="flex flex-wrap gap-2">
              {CITIES.map((city) => (
                <button
                  key={city}
                  onClick={() => toggleFilter("city", city)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-sm border transition-all",
                    searchParams.get("city") === city
                      ? "border-neon text-neon bg-neon/10"
                      : "border-white/20 text-white/60 hover:border-white/40"
                  )}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>

          {/* Format */}
          <div>
            <p className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-2">Format</p>
            <div className="flex flex-wrap gap-2">
              {FORMATS.map((f) => (
                <button
                  key={f.value}
                  onClick={() => toggleFilter("format", f.value)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-sm border transition-all",
                    searchParams.get("format") === f.value
                      ? "border-neon text-neon bg-neon/10"
                      : "border-white/20 text-white/60 hover:border-white/40"
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Genre */}
          <div>
            <p className="text-xs font-semibold text-white/40 uppercase tracking-widest mb-2">Genre</p>
            <div className="flex flex-wrap gap-2">
              {GENRES.map((g) => (
                <button
                  key={g}
                  onClick={() => toggleFilter("genre", g)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-sm border transition-all",
                    searchParams.get("genre") === g
                      ? "border-neon text-neon bg-neon/10"
                      : "border-white/20 text-white/60 hover:border-white/40"
                  )}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
