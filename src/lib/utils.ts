import { redirect } from "next/navigation";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { scheduleFormSchema } from "@/schema/schedule";
import { z } from "zod";
import { DAYS_OF_WEEK_IN_ORDER } from "@/data/constants";
import { eventFormSchema } from "@/schema/events";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function timeToInt(time: string) {
  return parseFloat(time.replace(":", "."));
}

export function redirectToSignin(callbackUrl: string): never {
  redirect(`/api/auth/signin?callbackUrl=${encodeURIComponent(callbackUrl)}`);
}

export function formatTime(rawTime: string) {
  return rawTime.split(":").slice(0, 2).join(":");
}

export function splitRange(time: string) {
  const commaIndex = time.indexOf(",");
  return {
    startTime: time.slice(1, commaIndex).trim(),
    endTime: time.slice(commaIndex + 1, time.length - 1).trim(),
  };
}

type ScheduleForm = z.infer<typeof scheduleFormSchema>;
type Availability = ScheduleForm["availabilities"][number];

export const formatRangeSched = ({
  startTime,
  endTime,
  ...rest
}: Availability) => {
  return {
    ...rest,
    availRange: `[${startTime},${endTime}]`,
  };
};

type EventForm = z.infer<typeof eventFormSchema>;

export const formatRangeEvent = <T extends Partial<EventForm>>({
  startTime,
  endTime,
  ...rest
}: T) => {
  return {
    ...rest,
    eventRange: `[${startTime},${endTime}]`,
  };
};

export function getDayOfWeek(
  dateStr: string,
): (typeof DAYS_OF_WEEK_IN_ORDER)[number] {
  const date = new Date(dateStr);
  return DAYS_OF_WEEK_IN_ORDER[date.getDay()];
}

export function formatTo12(time24: string) {
  const [h, m] = time24.split(":").map(Number);
  const date = new Date(0, 0, 0, h, m);

  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function getDirtyValues<T>(
  dirtyFields: Partial<Record<keyof T, any>>,
  allValues: T,
): Partial<T> {
  return Object.keys(dirtyFields).reduce((acc, key) => {
    acc[key as keyof T] = allValues[key as keyof T];
    return acc;
  }, {} as Partial<T>);
}
