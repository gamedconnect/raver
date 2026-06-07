import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const registerSchema = z.object({
  name: z.string().min(2).max(60),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  dataProcessingConsent: z.literal(true).refine((v) => v === true, {
    message: "You must accept the privacy policy",
  }),
});

export const eventQuerySchema = z.object({
  city: z.string().optional(),
  genre: z.string().optional(),
  format: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export const createEventSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().max(5000).optional(),
  format: z.enum(["CLUB", "WAREHOUSE", "OPEN_AIR", "FESTIVAL", "BOAT_PARTY", "ROOFTOP", "GALLERY", "OTHER"]),
  startAt: z.string().datetime(),
  endAt: z.string().datetime().optional(),
  doorsAt: z.string().datetime().optional(),
  venueName: z.string().max(200).optional(),
  venueAddress: z.string().max(300).optional(),
  city: z.string().min(1).max(100),
  country: z.string().length(2).default("AT"),
  locationHidden: z.boolean().default(false),
  locationRevealAt: z.string().datetime().optional(),
  minAge: z.number().int().min(0).max(21).optional(),
  dresscode: z.string().max(200).optional(),
  awareness: z.string().max(2000).optional(),
  genres: z.array(z.string()).min(1).max(5),
  hasPermit: z.boolean().default(false),
  hasSafetyConcept: z.boolean().default(false),
});

export const checkoutSchema = z.object({
  items: z.array(
    z.object({
      ticketTypeId: z.string(),
      quantity: z.number().int().min(1).max(10),
    })
  ).min(1).max(10),
  inviteCode: z.string().optional(),
});
