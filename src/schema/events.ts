import { z } from "zod";

export const eventFormSchema = z.object({
  title: z.string().min(1, "Required"),
  description: z.string().optional(),
  eventDate: z
    .string()
    .min(1, "Date is required")
    .refine((val) => /^\d{4}-\d{2}-\d{2}$/.test(val), {
      message: "Invalid date format",
    }),
  isActive: z.boolean().default(true),
  startTime: z
    .string()
    .regex(
      /^(0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/,
      "Time must be in the format HH:MM",
    ),
  endTime: z
    .string()
    .regex(
      /^(0[0-9]|1[0-9]|2[0-3]):[0-5][0-9]$/,
      "Time must be in the format HH:MM",
    ),
});
