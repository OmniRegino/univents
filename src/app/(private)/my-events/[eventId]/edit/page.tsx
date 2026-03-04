import { auth } from "@/auth";
import { EventForm } from "@/components/forms/EventForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/drizzle/db";
import { redirectToSignin } from "@/lib/utils";
import { notFound } from "next/navigation";
import { Suspense } from "react";

export const revalidate = 0;

export default async function EditEventPage({
  params: { eventId },
}: {
  params: { eventId: string };
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirectToSignin("/my-events");
  }
  return (
    <Suspense>
      <EditEvent user_id={session.user.id} eventId={eventId} />
    </Suspense>
  );
}
async function EditEvent({
  user_id,
  eventId,
}: {
  user_id: string;
  eventId: string;
}) {
  const [event, sched] = await Promise.all([
    db.query.events.findFirst({
      where: ({ id, creatorId }, { and, eq }) =>
        and(eq(creatorId, user_id), eq(id, eventId)),
      with: {
        users: {
          columns: {
            eventId: true,
          },
          limit: 1,
        },
      },
    }),

    db.query.user_avail.findMany({
      where: ({ userId }, { eq }) => eq(userId, user_id),
    }),
  ]);

  if (event == null) return notFound();
  return (
    <Card className="max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Edit Event</CardTitle>
      </CardHeader>
      <CardContent>
        <EventForm
          event={{ ...event, description: event.description || undefined }}
          sched={sched}
        />
      </CardContent>
    </Card>
  );
}
