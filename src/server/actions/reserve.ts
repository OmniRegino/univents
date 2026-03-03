"use server";
import { db } from "@/drizzle/db";
import { reserveEventSchema } from "@/schema/reserve";
import "use-server";
import { bookEvent } from "../googleCalendar";
import { events_users } from "@/drizzle/schema";
import { auth } from "@/auth";
import { and, eq } from "drizzle-orm";

export async function reserveEvent(eventId: string) {
  const session = await auth();

  if (!session?.user?.id || !session.user.email) {
    return { error: true };
  }

  const reserved = await db.query.events_users.findFirst({
    where: ({ eventId, userId }, { eq, and }) =>
      and(eq(eventId, eventId), eq(userId, session.user.id)),
  });

  if (reserved) throw new Error("User already booked!");

  try {
    await db.insert(events_users).values({
      userId: session.user.id,
      eventId: eventId,
    });
    return { success: true };
  } catch (err) {
    throw new Error("Failed to create user");
  }
}
