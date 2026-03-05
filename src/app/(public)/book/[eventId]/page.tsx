import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { db } from "@/drizzle/db";
import {
  cn,
  formatTime,
  formatTo12,
  getDayOfWeek,
  redirectToSignin,
  splitRange,
} from "@/lib/utils";
import ReserveButton from "@/components/ReserveButton";

export default async function BookEventsPage({
  params: { eventId },
}: {
  params: { eventId: string };
}) {
  const session = await auth();

  if (!session?.user || !session.user.email) redirectToSignin("/book");
  const event = await db.query.events.findFirst({
    where: ({ id }, { eq }) => eq(id, eventId),
    with: {
      users: {
        with: {
          user: {
            columns: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },
  });

  if (!event) return <div>Event not found</div>;
  const usersEmail = event.users.map((user) => ({ email: user.user.email }));
  const { startTime, endTime } = splitRange(event.eventRange);

  const start = formatTo12(formatTime(startTime));
  const end = formatTo12(formatTime(endTime));
  return (
    <div
      className={cn(
        "group flex flex-col rounded-xl border bg-card shadow-sm transition-all",
        "hover:shadow-md hover:-translate-y-0.5",
        !event.isActive && "opacity-60",

        // container-aware spacing
        "p-[clamp(0.75rem,1.5cqw,1.25rem)]",
      )}
    >
      {/* ================= HEADER ================= */}
      <div className="space-y-[0.4em]">
        <h3 className="font-semibold tracking-tight text-[clamp(0.95rem,2.2cqw,1.125rem)]">
          {event.title}
        </h3>

        {event.description && (
          <p className="line-clamp-2 text-[clamp(0.75rem,1.8cqw,0.875rem)] text-muted-foreground">
            {event.description}
          </p>
        )}
      </div>

      {/* ================= SCHEDULE ================= */}
      <div className="mt-[1em] space-y-[0.35em] text-[clamp(0.7rem,1.7cqw,0.85rem)]">
        <div className="flex justify-between">
          <span className="font-medium capitalize">
            {getDayOfWeek(event.eventDate)}
          </span>
          <span className="text-muted-foreground">{event.eventDate}</span>
        </div>

        <div className="text-muted-foreground">
          [{start}-{end}]
        </div>
      </div>

      {/* ================= FOOTER ================= */}
      <div className="mt-[1.25em] flex items-center justify-between border-t pt-[0.75em] text-[clamp(0.7rem,1.7cqw,0.85rem)]">
        <ReserveButton
          userEmail={session.user.email}
          eventId={event.id}
          googleCalId={event.googleCalId}
          creatorId={event.creatorId}
          usersEmail={usersEmail}
        />
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">Open Popover</Button>
          </PopoverTrigger>
          <PopoverContent>
            <ul>
              {event.users.map((u) => (
                <li key={u.user.id}>{u.user.name}</li>
              ))}
            </ul>
          </PopoverContent>
        </Popover>
      </div>
    </div>
  );
}
