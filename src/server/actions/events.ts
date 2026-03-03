"use server";

import { auth } from "@/auth";
import { db } from "@/drizzle/db";
import { events } from "@/drizzle/schema";
import { sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import "use-server";
import { z } from "zod";

import {
  createCalendarEvent,
  deleteCalendarEvent,
  updateCalendarEvent,
} from "../googleCalendar";
import { eventFormSchema } from "@/schema/events";
import { formatRangeEvent } from "@/lib/utils";
import { setClauses, toSnakeCase } from "@/lib/formatters";

export async function createEvent(
  unsafeData: z.infer<typeof eventFormSchema>,
): Promise<{ error: string } | undefined> {
  const session = await auth();
  const parsed = eventFormSchema.safeParse(unsafeData);
  if (
    !parsed.success ||
    !session?.user?.id ||
    !session.user.name ||
    !session.user.email
  ) {
    return { error: "Invalid Data!" };
  }

  const partialData = formatRangeEvent(parsed.data);

  const exists = await db.execute(
    sql`SELECT e.id FROM events e WHERE ${session.user.id} = e.creator_id AND ${partialData.eventDate} = e.event_date AND ${partialData.eventRange} && e.event_range`,
  );

  if (exists.rowCount !== 0) return { error: "Event overlap!" };

  let resObj;
  try {
    resObj = await createCalendarEvent(
      session.user.id,
      session.user.email!,
      parsed.data,
    );

    await db.insert(events).values({
      ...partialData,
      googleCalLink: resObj.htmlLink!,
      googleCalId: resObj.id!,
      createdBy: session.user.name!,
      creatorId: session.user.id!,
    });
  } catch (err) {
    if (resObj!) {
      await deleteCalendarEvent(session.user.id, resObj.id!);
      return { error: "Database Error" };
    }
    return { error: "Failed creating event!" };
  }

  redirect("/my-events");
}

export async function updateEvent(
  eventId: string,
  calendarId: string,
  dirtyData: Partial<z.infer<typeof eventFormSchema>>,
): Promise<{ error: string } | undefined> {
  const session = await auth();
  //const parsed = eventFormSchema.safeParse(unsafeData);

  if (!session?.user?.id) {
    return { error: "Misformat Data!" };
  }

  var uniqueOldData: Object | null | undefined;

  const set = setClauses(formatRangeEvent(dirtyData));
  const setClause = sql.join(set, sql`, `);
  const columns = Object.keys(dirtyData);
  const returningColumns = columns.map((col) => {
    if (col === "startTime" || col === "endTime") {
      return sql.raw(`old.event_range`);
    }
    return sql.raw(`old.${toSnakeCase(col)}`);
  });
  try {
    const { rows } = await db.execute(sql`
        WITH old AS (
          SELECT * FROM events WHERE id = ${eventId}
        )
        UPDATE events
        SET ${setClause}
        FROM old
        WHERE events.id = old.id
        RETURNING ${sql.join(returningColumns, sql`, `)}
      `);
    uniqueOldData = rows[0];

    await updateCalendarEvent(session.user.id, calendarId, dirtyData);
  } catch (err) {
    if (uniqueOldData) {
      const revertClauses = Object.entries(uniqueOldData).map(
        ([key, value]) => sql`${sql.identifier(key)} = ${value}`,
      );
      const revertClause = sql.join(revertClauses, sql`, `);
      await db.execute(sql`
        UPDATE events
        SET ${revertClause}
        WHERE id = ${eventId}
        `);
      return { error: "Google Calendar Error: Event not updated" };
    }
    return { error: "Failed updating event!" };
  }

  redirect("/my-events");
}

export async function deleteEvent(
  eventId: string,
): Promise<{ error: string } | undefined> {
  const session = await auth();

  if (!session?.user?.id || !session.user.name) {
    return { error: "Missing auth" };
  }
  var uniqueDeleted: Object | undefined;
  try {
    const { rows } = await db.execute(
      sql` DELETE FROM events WHERE id = ${eventId} RETURNING * `,
    );
    uniqueDeleted = rows[0];
    await deleteCalendarEvent(session.user.id, eventId);
  } catch (err) {
    if (uniqueDeleted) {
      const keys = Object.keys(uniqueDeleted);
      const values = Object.values(uniqueDeleted);

      await db.execute(sql` 
        INSERT INTO events (${sql.join(
          keys.map((key) => sql.identifier(key)),
          sql`, `,
        )})
        VALUES (${sql.join(
          values.map((v) => sql`${v}`),
          sql`, `,
        )})`);
      return { error: "Google Calendar error: Event not deleted!" };
    }

    return { error: "Failed: Event now inActive!" };
  }

  const res = redirect("/my-events");
}
