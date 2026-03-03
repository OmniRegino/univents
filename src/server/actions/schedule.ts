"use server";

import { auth } from "@/auth";
import { db } from "@/drizzle/db";
import { user_avail } from "@/drizzle/schema";
import { formatRangeSched } from "@/lib/utils";
import { scheduleFormSchema } from "@/schema/schedule";
import { eq } from "drizzle-orm";
import { BatchItem } from "drizzle-orm/batch";
import "use-server";
import { z } from "zod";

export async function saveSchedule(
  unsafeData: z.infer<typeof scheduleFormSchema>,
) {
  const session = await auth();

  const { success, data } = scheduleFormSchema.safeParse(unsafeData);

  if (!success || session?.user?.id == null) {
    return { error: true };
  }

  const { availabilities } = data;
  const statements: [BatchItem<"pg">] = [
    db.delete(user_avail).where(eq(user_avail.userId, session.user.id)),
  ];

  if (availabilities.length > 0) {
    statements.push(
      db
        .insert(user_avail)
        .values(availabilities.map((avail) => formatRangeSched(avail))),
    );
  }

  await db.batch(statements);
}
