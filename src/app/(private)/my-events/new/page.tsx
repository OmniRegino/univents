import { auth } from "@/auth";
import { EventForm } from "@/components/forms/EventForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/drizzle/db";
import { redirectToSignin } from "@/lib/utils";
import { CalendarRange } from "lucide-react";
import Link from "next/link";

export default async function NewEventPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirectToSignin("/my-events");
  }

  const sched = await db.query.user_avail.findMany({
    where: ({ userId }, { eq }) => eq(userId, session.user.id),
  });

  if (sched.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4">
        <CalendarRange className="size-16 mx-auto" />
        You do not have any Schedule yet.
        <Button asChild>
          <Link href="/schedule" className="">
            Set Schedule
          </Link>
        </Button>
      </div>
    );
  }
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
