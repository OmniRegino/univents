import { auth } from "@/auth";
import EventCard from "@/components/EventCard";
import { db } from "@/drizzle/db";
import { CalendarRange } from "lucide-react";

export default async function ReservationsPage() {
  const session = await auth();

  if (!session?.user) return <div>Not found</div>;

  const reservations = await db.query.events_users.findMany({
    where: ({ userId }, { eq }) => eq(userId, session.user.id),
    with: { event: true },
  });

  return (
    <div className="text-center container my-4 mx-auto">
      {reservations.length > 0 ? (
        <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(400px,1fr))]">
          {reservations.map((res) => (
            <EventCard key={res.event.id} {...res.event} userId={res.userId} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <CalendarRange className="size-16 mx-auto" />
          You do not have any reservations for events yet.
        </div>
      )}
    </div>
  );
}
