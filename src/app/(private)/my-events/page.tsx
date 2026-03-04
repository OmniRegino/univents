import { auth } from "@/auth";
import EventCard from "@/components/EventCard";
import { Button } from "@/components/ui/button";

import { db } from "@/drizzle/db";
import { redirectToSignin } from "@/lib/utils";
import { CalendarPlus, CalendarRange } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

export const revalidate = 0;

export default async function EventsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirectToSignin("/my-events");
  }
  return (
    <Suspense>
      <UserEvents userId={session.user.id} />
    </Suspense>
  );
}

async function UserEvents({ userId }: { userId: string }) {
  const events = await db.query.events.findMany({
    where: ({ creatorId }, { eq }) => eq(creatorId, userId),
    orderBy: ({ createdAt }, { desc }) => desc(createdAt),
    with: {
      users: {
        with: {
          user: {
            columns: {
              name: true,
              email: true,
            },
          },
        },
      },
    },
  });

  return (
    <>
      <div className="flex gap-4 items-baseline">
        <h1 className="text-3xl lg:text-4xl xl:text-5xl font-semibold mb-6">
          Events
        </h1>
        <Button asChild>
          <Link href="/my-events/new">
            <CalendarPlus className="mr-4 size-6" /> New Event
          </Link>
        </Button>
      </div>
      {events.length > 0 ? (
        <div className="grid gap-8 grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} {...event} userId={userId} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <CalendarRange className="size-16 mx-auto" />
          You do not have any events yet. Create your first event to get
          started!
          <Button size="lg" className="text-lg" asChild>
            <Link href="/my-events/new">
              <CalendarPlus className="mr-4 size-6" /> New Event
            </Link>
          </Button>
        </div>
      )}
    </>
  );
}
