import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Genres
  const genres = [
    { name: "Techno", slug: "techno" },
    { name: "House", slug: "house" },
    { name: "Drum & Bass", slug: "drum-bass" },
    { name: "Psytrance", slug: "psytrance" },
    { name: "Hard Techno", slug: "hard-techno" },
    { name: "Industrial", slug: "industrial" },
    { name: "Ambient", slug: "ambient" },
    { name: "Electro", slug: "electro" },
  ];

  for (const g of genres) {
    await db.genre.upsert({ where: { slug: g.slug }, create: g, update: {} });
  }

  // Admin user
  const adminHash = await bcrypt.hash("admin1234", 12);
  const admin = await db.user.upsert({
    where: { email: "admin@raveradar.com" },
    create: {
      email: "admin@raveradar.com",
      name: "RaveRadar Admin",
      passwordHash: adminHash,
      role: "SUPER_ADMIN",
      dataProcessingConsent: true,
      consentTimestamp: new Date(),
    },
    update: {},
  });

  // Demo organizer
  const organizer = await db.organizer.upsert({
    where: { slug: "kollektiv-noir" },
    create: {
      slug: "kollektiv-noir",
      name: "Kollektiv Noir",
      email: "info@kollektiv-noir.at",
      city: "Wien",
      status: "VERIFIED",
      verifiedAt: new Date(),
      description: "Wiener Techno-Kollektiv für Warehouse Events und Outdoor-Raves seit 2018.",
      instagramUrl: "https://instagram.com/kollektiv_noir",
    },
    update: {},
  });

  // Demo organizer user
  const orgHash = await bcrypt.hash("organizer1234", 12);
  const orgUser = await db.user.upsert({
    where: { email: "organizer@raveradar.com" },
    create: {
      email: "organizer@raveradar.com",
      name: "Venue Manager",
      passwordHash: orgHash,
      role: "ORGANIZER_OWNER",
      dataProcessingConsent: true,
      consentTimestamp: new Date(),
    },
    update: {},
  });

  await db.organizerMember.upsert({
    where: { organizerId_userId: { organizerId: organizer.id, userId: orgUser.id } },
    create: { organizerId: organizer.id, userId: orgUser.id, role: "OWNER" },
    update: {},
  });

  // Demo events
  const technoGenre = await db.genre.findUnique({ where: { slug: "techno" } });
  const hardTechnoGenre = await db.genre.findUnique({ where: { slug: "hard-techno" } });
  const houseGenre = await db.genre.findUnique({ where: { slug: "house" } });

  const event1 = await db.event.upsert({
    where: { slug: "schwarze-nacht-vol-12" },
    create: {
      slug: "schwarze-nacht-vol-12",
      organizerId: organizer.id,
      status: "PUBLISHED",
      publishedAt: new Date(),
      format: "WAREHOUSE",
      title: "Schwarze Nacht Vol. 12",
      description: "Die legendäre Warehouse-Party kehrt zurück. 12 Stunden Techno in einem verlassenen Fabrikgebäude. Drei Floors, kuratiertes Line-up, Awareness-Team vor Ort.",
      startAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      endAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 + 12 * 60 * 60 * 1000),
      doorsAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 - 60 * 60 * 1000),
      city: "Wien",
      venueName: "Fabrik X — geheime Location",
      locationHidden: true,
      locationRevealAt: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
      minAge: 18,
      hasPermit: true,
      hasSafetyConcept: true,
      awareness: "Unser Awareness-Team ist die gesamte Nacht vor Ort. Bei Problemen findet ihr uns am Eingang oder sprecht direkt das Personal an. No means no.",
      genres: {
        create: [
          { genreId: technoGenre!.id },
          { genreId: hardTechnoGenre!.id },
        ],
      },
      lineupActs: {
        create: [
          { name: "Phase Fatale", isHeadliner: true, order: 1 },
          { name: "Alignment", isHeadliner: false, order: 2 },
          { name: "Korolova", isHeadliner: false, order: 3 },
          { name: "Spfdj", isHeadliner: false, order: 4 },
        ],
      },
    },
    update: {},
  });

  await db.ticketType.deleteMany({ where: { eventId: event1.id } });
  await db.ticketType.createMany({
    data: [
      { eventId: event1.id, name: "Early Bird", category: "EARLY_BIRD", priceInCents: 1200, quantity: 100, quantitySold: 87, saleEndAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) },
      { eventId: event1.id, name: "Regular", category: "REGULAR", priceInCents: 1800, quantity: 300, quantitySold: 120 },
      { eventId: event1.id, name: "Late", category: "LATE", priceInCents: 2500, quantity: 100, quantitySold: 0 },
    ],
  });

  const event2 = await db.event.upsert({
    where: { slug: "forest-frequency-2026" },
    create: {
      slug: "forest-frequency-2026",
      organizerId: organizer.id,
      status: "PUBLISHED",
      publishedAt: new Date(),
      format: "OPEN_AIR",
      title: "Forest Frequency 2026",
      description: "Drei Tage elektronische Musik im Wald. Camping, Natur, Techno und Psytrance auf vier Stages.",
      startAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      endAt: new Date(Date.now() + 33 * 24 * 60 * 60 * 1000),
      city: "Graz",
      venueName: "Waldgelände Steiermark",
      venueAddress: "Grazer Bergweg 12, 8010 Graz",
      locationHidden: false,
      minAge: 18,
      hasPermit: true,
      hasSafetyConcept: true,
      genres: {
        create: [
          { genreId: technoGenre!.id },
          { genreId: houseGenre!.id },
        ],
      },
      lineupActs: {
        create: [
          { name: "Paula Temple", isHeadliner: true, order: 1 },
          { name: "The Hacker", isHeadliner: true, order: 2 },
          { name: "Objekt", isHeadliner: false, order: 3 },
        ],
      },
    },
    update: {},
  });

  await db.ticketType.deleteMany({ where: { eventId: event2.id } });
  await db.ticketType.createMany({
    data: [
      { eventId: event2.id, name: "Early Bird 3-Tages-Pass", category: "EARLY_BIRD", priceInCents: 7900, quantity: 200, quantitySold: 180 },
      { eventId: event2.id, name: "Regular 3-Tages-Pass", category: "FESTIVAL_PASS", priceInCents: 11900, quantity: 500, quantitySold: 200 },
      { eventId: event2.id, name: "Camping-Upgrade", category: "CAMPING", priceInCents: 2500, quantity: 300, quantitySold: 80 },
    ],
  });

  console.log("✓ Seed complete");
  console.log("  Admin: admin@raveradar.com / admin1234");
  console.log("  Organizer: organizer@raveradar.com / organizer1234");
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect());
