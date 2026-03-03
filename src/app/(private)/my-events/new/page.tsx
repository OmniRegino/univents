import { auth } from "@/auth";
import { EventForm } from "@/components/forms/EventForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/drizzle/db";
import { redirectToSignin } from "@/lib/utils";

export default async function NewEventPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirectToSignin("/my-events");
  }

  const sched = await db.query.user_avail.findMany({
    where: ({ userId }, { eq }) => eq(userId, session.user.id),
  });
  if (!sched) return <div>Not found</div>;
  return (
    <Card className="max-w-md mx-auto">
      <CardHeader>
        <CardTitle>New Event</CardTitle>
      </CardHeader>
      <CardContent>
        <EventForm sched={sched} />
      </CardContent>
    </Card>
  );
}
