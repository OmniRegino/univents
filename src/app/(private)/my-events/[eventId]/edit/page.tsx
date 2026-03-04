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
      <EditEvent userId={session.user.id} eventId={eventId} />
    </Suspense>
  );
}
async function EditEvent({
  userId,
  eventId,
}: {
  userId: string;
  eventId: string;
}) {
  const [event, sched] = await Promise.all([
    db.query.events.findFirst({
      where: ({ id, creatorId }, { and, eq }) =>
        and(eq(creatorId, userId), eq(id, eventId)),
    }),

    db.query.user_avail.findMany({
      where: ({ userId }, { eq }) => eq(userId, userId),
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
