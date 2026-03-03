import {
  cn,
  formatTime,
  formatTo12,
  getDayOfWeek,
  splitRange,
} from "@/lib/utils";
import { Button } from "./ui/button";
import Link from "next/link";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

type EventCardProps = {
  id: string;
  userId: string;
  creatorId: string;
  isActive: boolean;
  title: string;
  createdBy: string;
  eventDate: string;
  eventRange: string;
  description: string | null;
  userCount?: number;
  users?: {
    userId: string;
    eventId: string;
    user: {
      name: string | null;
      email: string;
    };
  }[];
};

export default function EventCard({
  id,
  userId,
  creatorId,
  isActive,
  title,
  createdBy,
  eventDate,
  eventRange,
  description,
  userCount,
  users,
}: EventCardProps) {
  if (!eventRange) return;
  const { startTime, endTime } = splitRange(eventRange);

  const start = formatTo12(formatTime(startTime));
  const end = formatTo12(formatTime(endTime));
  const isEmpty = !users || users.length === 0;

  const CardContent = (
    <div
      className={cn(
        "group flex flex-col rounded-xl border bg-card p-5 shadow-sm transition-all",
        "hover:shadow-md hover:-translate-y-0.5",
        !isActive && "opacity-60",
      )}
    >
      {/* ================= HEADER ================= */}
      <div className="space-y-1">
        <h3 className="text-lg font-semibold tracking-tight">{title}</h3>

        {description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {description}
          </p>
        )}
      </div>

      {/* ================= SCHEDULE ================= */}
      <div className="mt-4 space-y-1 text-sm">
        <div className="flex justify-between">
          <span className="font-medium capitalize">
            {getDayOfWeek(eventDate)}
          </span>
          <span className="text-muted-foreground">{eventDate}</span>
        </div>

        <div className="text-muted-foreground">{`[${start}-${end}]`}</div>
      </div>

      {/* ================= FOOTER ================= */}
      <div className="mt-6 flex items-center justify-between border-t pt-4 text-sm">
        {creatorId !== userId ? (
          <>
            <div>
              <p className="text-muted-foreground">Created by</p>
              <p className="font-medium">{createdBy}</p>
            </div>

            <div className="text-right">
              <p className="text-muted-foreground">
                Participants:{" "}
                <span className="font-semibold">
                  {userCount ? userCount : 0}
                </span>
              </p>
            </div>
          </>
        ) : (
          <>
            <Button asChild>
              <Link href={`/my-events/${id}/edit`}>Edit</Link>
            </Button>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">Participants</Button>
              </PopoverTrigger>
              <PopoverContent>
                <ul>
                  {users?.map((user) => (
                    <li key={user.user.name}>{user.user.name}</li>
                  ))}
                </ul>
              </PopoverContent>
            </Popover>
          </>
        )}
      </div>
    </div>
  );

  return isEmpty ? (
    <Link href={`/book/${id}`} className="block">
      {CardContent}
    </Link>
  ) : (
    CardContent
  );
}
