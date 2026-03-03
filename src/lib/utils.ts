import { redirect } from "next/navigation";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { scheduleFormSchema } from "@/schema/schedule";
import { z } from "zod";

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
