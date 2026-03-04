"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTrigger,
  AlertDialogTitle,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "../ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Input } from "../ui/input";
import Link from "next/link";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { Switch } from "../ui/switch";
import { format } from "date-fns";
import { useEffect, useMemo, useRef, useTransition } from "react";
import toast from "react-hot-toast";

import { createEvent, deleteEvent, updateEvent } from "@/server/actions/events";
import { eventFormSchema } from "@/schema/events";
import { DAYS_OF_WEEK_IN_ORDER } from "@/data/constants";
import { formatTime, getDirtyValues, splitRange } from "@/lib/utils";
import { formatTimeString } from "@/lib/formatters";
import { getEndTimes, getStartTimes } from "@/lib/event-form";

type EventFormProps = {
  sched: {
    id: string;
    dayOfWeek: (typeof DAYS_OF_WEEK_IN_ORDER)[number];
    userId: string;
    availRange: string;
  }[];

  event?: {
    id: string;
    googleCalId: string;
    title: string;
    eventRange: string;
    eventDate: string;
    description?: string;
    isActive: boolean;
    users: {
      eventId: string;
    }[];
  };
};

export function EventForm({ sched, event }: EventFormProps) {
  const [isDeletePending, startDeleteTransition] = useTransition();
  const isFirstRender = useRef(true);

  const { startTime, endTime } = event?.eventRange
    ? splitRange(event.eventRange)
    : { startTime: "", endTime: "" };

  const form = useForm<z.infer<typeof eventFormSchema>>({
    resolver: zodResolver(eventFormSchema),
    defaultValues: {
      title: event?.title ?? "",
      description: event?.description ?? "",
      eventDate: event?.eventDate ?? "",
      startTime: formatTime(startTime),
      endTime: formatTime(endTime),
      isActive: true,
    },
  });

  const selectedDate = form.watch("eventDate");
  const selectedStartTime = form.watch("startTime");

  const startTimes = useMemo(() => {
    if (!selectedDate) return [];
    return getStartTimes(sched, selectedDate);
  }, [sched, selectedDate]);

  const endTimes = useMemo(() => {
    if (!selectedDate || !selectedStartTime) return [];
    return getEndTimes(sched, selectedStartTime, startTimes, selectedDate);
  }, [sched, selectedStartTime]);

  useEffect(() => {
    if (isFirstRender.current) return;
    form.setValue("startTime", "");
    form.setValue("endTime", "");
  }, [selectedDate]);

  useEffect(() => {
    if (isFirstRender.current) return;
    form.setValue("endTime", "");
  }, [selectedStartTime]);

  useEffect(() => {
    isFirstRender.current = false;
    return () => {
      isFirstRender.current = true;
    };
  }, []);

  async function onSubmit(values: z.infer<typeof eventFormSchema>) {
    if (!event) {
      const data = await createEvent(values);

      if (data?.error) {
        toast.error(data.error);
      }
      return;
    }

    const dirty = getDirtyValues(form.formState.dirtyFields, values);

    if (!Object.keys(dirty).length) {
      toast("Nothing changed");
      return;
    }

    dirty.startTime ??= values.startTime;
    dirty.endTime ??= values.endTime;
    dirty.eventDate ??= event.eventDate;

    const data = await updateEvent(event.id, event.googleCalId, dirty);

    if (data?.error) {
      toast.error(data.error);
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex gap-6 flex-col"
      >
        {form.formState.errors.root && (
          <div className="text-destructive text-sm">
            {form.formState.errors.root.message}
          </div>
        )}
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Event Name</FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormDescription>
                The name users will see when booking
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea className="resize-none h-32" {...field} />
              </FormControl>
              <FormDescription>
                Optional description of the event
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="eventDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Date</FormLabel>
              <FormControl>
                <Input
                  disabled={(event?.users?.length ?? 0) > 0}
                  type="date"
                  value={field.value ?? ""}
                  onChange={(e) => field.onChange(e.target.value)}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="startTime"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Start Time</FormLabel>
              <Select
                disabled={
                  (!event?.eventRange && !selectedDate) ||
                  (event?.users?.length ?? 0) > 0
                }
                onValueChange={field.onChange}
                defaultValue={field.value}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        !selectedDate
                          ? "Select an Event date first"
                          : "Select Event start time"
                      }
                    />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {startTimes.map((time) => (
                    <SelectItem
                      key={time.toISOString()}
                      value={format(time, "HH:mm")}
                    >
                      {formatTimeString(time)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <FormMessage />
            </FormItem>
          )}
        />
        -
        <FormField
          control={form.control}
          name="endTime"
          render={({ field }) => (
            <FormItem>
              <FormLabel>End Time</FormLabel>
              <Select
                disabled={
                  (!event?.eventRange && !selectedStartTime) ||
                  (event?.users?.length ?? 0) > 0
                }
                onValueChange={field.onChange}
                defaultValue={field.value}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        !selectedStartTime
                          ? "Select an Event start time first"
                          : "Select Event end time"
                      }
                    />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {endTimes.map((time) => (
                    <SelectItem
                      key={time.toISOString()}
                      value={format(time, "HH:mm")}
                    >
                      {formatTimeString(time)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="isActive"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-center gap-2">
                <FormControl>
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <FormLabel>Active</FormLabel>
              </div>
              <FormDescription>
                Inactive events will not be visible for users to book
              </FormDescription>
            </FormItem>
          )}
        />
        <div className="flex gap-2 justify-end">
          {event && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="destructiveGhost"
                  disabled={isDeletePending || form.formState.isSubmitting}
                >
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete
                    your this event.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    disabled={isDeletePending || form.formState.isSubmitting}
                    variant="destructive"
                    onClick={() => {
                      startDeleteTransition(async () => {
                        const data = await deleteEvent(
                          event.id,
                          event.googleCalId,
                        );

                        if (data?.error) {
                          form.setError("root", {
                            message: data.error,
                          });
                        }
                      });
                    }}
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}

          <Button
            disabled={isDeletePending || form.formState.isSubmitting}
            type="button"
            asChild
            variant="outline"
          >
            <Link href="/my-events">Cancel</Link>
          </Button>
          <Button
            disabled={isDeletePending || form.formState.isSubmitting}
            type="submit"
          >
            Save
          </Button>
        </div>
      </form>
    </Form>
  );
}
