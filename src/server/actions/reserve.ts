"use server";
import { db } from "@/drizzle/db";
import "use-server";
import { bookEvent } from "../googleCalendar";
import { events_users } from "@/drizzle/schema";
import { auth } from "@/auth";
import { and, eq, sql } from "drizzle-orm";

type ActionResult = {
  success?: boolean;
  error?: string;
};

export async function reserveEvent(
  id: string,
  googleCalId: string,
  creatorId: string,
  usersEmail: Object[],
): Promise<ActionResult> {
  const session = await auth();

  if (!session?.user?.id || !session.user.email) {
    throw new Error("Failed to create user");
  }

  const reserved = await db.query.events_users.findFirst({
    where: ({ eventId, userId }, { eq, and }) =>
      and(eq(eventId, id), eq(userId, session.user.id)),
  });

  if (reserved) throw new Error("User already booked!");
  let resItem: { id: string }[] | undefined;
  console.log("res, ems", usersEmail);
  try {
    resItem = await db
      .insert(events_users)
      .values({
        userId: session.user.id,
        eventId: id,
      })
      .returning({ id: events_users.userId });

    await bookEvent(googleCalId, creatorId, usersEmail, session.user.email);

    return { success: true };
  } catch (err) {
    if (resItem?.length) {
      await db
        .delete(events_users)
        .where(
          and(
            eq(events_users.userId, session.user.id),
            eq(events_users.eventId, id),
          ),
        );
    }

    throw new Error("Failed to create user");
  }
}

export async function cancelEvent(
  eventId: string,
  googleCalId: string,
  creatorId: string,
  usersEmail: { email: string }[],
): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user.id) return { error: "Invalid Id" };
  const newEmails = usersEmail.filter((u) => u.email !== session.user.email);

  let deleted;
  try {
    const { rows } = await db.execute(
      sql` DELETE FROM events_users WHERE user_id = ${session.user.id} AND event_id = ${eventId}`,
    );
    deleted = rows[0];
    await bookEvent(googleCalId, creatorId, newEmails);
    return { success: true };
  } catch (err) {
    console.error(err);
    if (deleted) {
      const keys = Object.keys(deleted);
      const values = Object.values(deleted);

      await db.execute(sql`       
        INSERT INTO events_users (${sql.join(
          keys.map((key) => sql.identifier(key)),
          sql`, `,
        )})
        VALUES (${sql.join(
          values.map((v) => sql`${v}`),
          sql`, `,
        )})`);
      throw new Error("Google Calendar Error");
    }
    throw new Error("Cancel reservartion failed");
  }
}
