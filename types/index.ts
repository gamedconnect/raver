import type {
  User,
  Event,
  Organizer,
  TicketType,
  LineupAct,
  MediaLink,
  Genre,
  EventGenre,
  Ticket,
  Order,
  PlannerItem,
} from "@prisma/client";

export type EventWithRelations = Event & {
  organizer: Pick<Organizer, "id" | "name" | "slug" | "logoUrl" | "status">;
  genres: (EventGenre & { genre: Genre })[];
  ticketTypes: TicketType[];
  lineupActs: LineupAct[];
  mediaLinks: MediaLink[];
  _count?: { savedBy: number };
};

export type TicketWithDetails = Ticket & {
  ticketType: TicketType & { event: Pick<Event, "id" | "title" | "slug" | "startAt" | "city" | "posterUrl"> };
  order: Pick<Order, "id" | "status" | "totalInCents" | "currency">;
};

export type PlannerItemWithEvent = PlannerItem & {
  event: Pick<Event, "id" | "title" | "slug" | "startAt" | "city" | "posterUrl" | "locationHidden">;
};

export type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: string };
