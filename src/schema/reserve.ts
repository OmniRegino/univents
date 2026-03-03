import { z } from "zod";

export const reserveEventSchema = z.object({
  eventId: z.string().uuid().min(1),
});
