import { ScheduleForm } from "@/components/forms/ScheduleForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "@/drizzle/db";
import { auth } from "@/auth";
import { redirectToSignin } from "@/lib/utils";
import { Suspense } from "react";

export const revalidate = 0;

export default async function SchedulePage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirectToSignin("/schedule");
  }
  return (
    <Suspense>
      <UserSchedule userId={session.user.id} />;
    </Suspense>
  );
}

async function UserSchedule({ userId }: { userId: string }) {
  const user = await db.query.users.findFirst({
    where: ({ id }, { eq }) => eq(id, userId),
    with: { available: true },
  });

  if (!user) {
    return <div>Not found</div>;
  }

  return (
    <Card className="max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Schedule</CardTitle>
      </CardHeader>
      <CardContent>
        <ScheduleForm user={user} />
      </CardContent>
    </Card>
  );
}
