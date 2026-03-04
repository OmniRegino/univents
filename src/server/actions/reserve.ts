"use server";
import { db } from "@/drizzle/db";
import "use-server";
import { bookEvent } from "../googleCalendar";
import { events_users } from "@/drizzle/schema";
import { auth } from "@/auth";

export async function reserveEvent(
  id: string,
  googleCalId: string,
  creatorId: string,
  usersEmail: Object[],
) {
  const session = await auth();

  if (!session?.user?.id || !session.user.email) {
    throw new Error("Failed to create user");
  }

  const reserved = await db.query.events_users.findFirst({
    where: ({ eventId, userId }, { eq, and }) =>
      and(eq(eventId, id), eq(userId, session.user.id)),
  });

  if (reserved) throw new Error("User already booked!");

  try {
    await bookEvent(googleCalId, creatorId, session.user.email, usersEmail);
    await db.insert(events_users).values({
      userId: session.user.id,
      eventId: id,
    });
    return { success: true };
  } catch (err) {
    throw new Error("Failed to create user");
  }
}
