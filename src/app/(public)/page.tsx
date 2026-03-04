import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/drizzle/db";
import { sql } from "drizzle-orm";
import { CalendarRange } from "lucide-react";
import EventCard from "@/components/EventCard";
import { Suspense } from "react";

type RawEvent = {
  id: string;
  creatorId: string;
  isActive: boolean;
  title: string;
  createdBy: string;
  eventDate: string;
  eventRange: string;
  description: string | null;
};

export default async function HomePage() {
  const session = await auth();

  if (!session?.user) redirect("api/auth/signin");
  return (
    <Suspense>
      <Events userId={session.user.id} />
    </Suspense>
  );
}
async function Events({ userId }: { userId: string }) {
  const { rows: data } = await db.execute<RawEvent>(sql`
    SELECT
      e.id ,
      e.title,
      e.description,
      e.event_range AS "eventRange",
      e.event_date AS "eventDate",
      e.created_by AS "createdBy",
      e.creator_id AS "creatorId",
      e.is_active,
      COALESCE(s.user_count, 0) AS "userCount"
    FROM events e

    JOIN user_availability u
    ON u.user_id = ${userId}
    AND LOWER(to_char(e.event_date, 'FMDay')) = u.day_of_week::text
    AND e.event_range && u.avail_range

    LEFT JOIN LATERAL (
      SELECT COUNT(*) AS user_count
      FROM events_users es
      WHERE es.event_id = e.id
    ) s ON TRUE

    WHERE NOT EXISTS (
      SELECT 1
      FROM events_users eu
      WHERE eu.event_id = e.id
      AND eu.user_id = ${userId}
    )

    ORDER BY e.event_date;
    `);

  const events = data.filter((d) => d.creatorId !== userId);
  console.log("ev", events);
  return (
    <div className="text-center container my-4 mx-auto">
      {events.length > 0 ? (
        <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(400px,1fr))]">
          {events.map((event) => (
            <EventCard key={event.id} {...event} userId={userId} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <CalendarRange className="size-16 mx-auto" />
          You do not have any events yet. Create your first event to get
          started!
        </div>
      )}
    </div>
  );
}
