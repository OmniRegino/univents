"use client";

import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "../ui/form";
import { Button } from "../ui/button";
import { DAYS_OF_WEEK_IN_ORDER } from "@/data/constants";
import { scheduleFormSchema } from "@/schema/schedule";
import { formatTime, splitRange, timeToInt } from "@/lib/utils";

import { Fragment } from "react";
import { Plus, X } from "lucide-react";
import { Input } from "../ui/input";
import { saveSchedule } from "@/server/actions/schedule";
import toast from "react-hot-toast";
import { timeToMinutes } from "@/lib/formatters";

type Availability = {
  userId: string;
  availRange: string;
  dayOfWeek: (typeof DAYS_OF_WEEK_IN_ORDER)[number];
};

type ScheduleFormProps = {
  user: { id: string; email: string; available: Availability[] };
};

type SortTimesProps = Omit<Availability, "availRange"> & {
  startTime: string;
  endTime: string;
};

function sortTimes(schedTimes: SortTimesProps[]) {
  schedTimes.sort((a, b) => {
    const aMinutes = timeToMinutes(a.startTime);
    const bMinutes = timeToMinutes(b.startTime);

    if (aMinutes < bMinutes) return -1;
    if (aMinutes > bMinutes) return 1;
    return 0;
  });
  return schedTimes;
}

function getNewInital(schedTimes: SortTimesProps[], dayOfWeek: string) {
  const t = schedTimes.filter((s) => s.dayOfWeek === dayOfWeek);
  if (t.length === 0) return { start: "09:00", end: "17:00" };

  const sorted = sortTimes(t);
  return { start: sorted[sorted.length - 1].endTime, end: "00:00" };
}

export function ScheduleForm({ user }: ScheduleFormProps) {
  const availabilities = user.available.map((item) => {
    const { startTime, endTime } = splitRange(item.availRange);
    return {
      userId: item.userId,
      dayOfWeek: item.dayOfWeek,
      startTime: formatTime(startTime),
      endTime: formatTime(endTime),
    };
  });

  const form = useForm<z.infer<typeof scheduleFormSchema>>({
    resolver: zodResolver(scheduleFormSchema),
    defaultValues: {
      availabilities: availabilities.sort(
        (a, b) => timeToInt(a.startTime) - timeToInt(b.startTime),
      ),
    },
  });

  const {
    append: addAvailability,
    remove: removeAvailability,
    fields: availabilityFields,
  } = useFieldArray({ name: "availabilities", control: form.control });

  const schedTimes = useWatch({
    control: form.control,
    name: "availabilities",
  });

  const groupedAvailabilityFields = Object.groupBy(
    availabilityFields.map((field, index) => ({ ...field, index })),
    (availability) => availability.dayOfWeek,
  );

  async function onSubmit(values: z.infer<typeof scheduleFormSchema>) {
    const data = await saveSchedule(values);

    if (data?.error) {
      form.setError("root", {
        message: "There was an error saving your schedule",
      });
    } else {
      toast.success("Schedule Saved!!");
    }
  }
  console.log("sT", schedTimes);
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

        <div className="grid grid-cols-[auto,1fr] gap-y-6 gap-x-4">
          {DAYS_OF_WEEK_IN_ORDER.map((dayOfWeek) => (
            <Fragment key={dayOfWeek}>
              <div className="capitalize text-sm font-semibold">
                {dayOfWeek.substring(0, 3)}
              </div>
              <div className="flex flex-col gap-2">
                <Button
                  type="button"
                  className="size-6 p-1"
                  variant="outline"
                  onClick={() => {
                    const { start, end } = getNewInital(schedTimes, dayOfWeek);

                    addAvailability({
                      userId: user.id,
                      dayOfWeek,
                      startTime: start,
                      endTime: end,
                    });
                  }}
                >
                  <Plus className="size-full" />
                </Button>
                {groupedAvailabilityFields[dayOfWeek]?.map(
                  (field, labelIndex) => (
                    <div className="flex flex-col gap-1" key={field.id}>
                      <div className="flex gap-2 items-center">
                        <FormField
                          control={form.control}
                          name={`availabilities.${field.index}.startTime`}
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <Input
                                  className="w-24"
                                  aria-label={`${dayOfWeek} Start Time ${
                                    labelIndex + 1
                                  }`}
                                  {...field}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        -
                        <FormField
                          control={form.control}
                          name={`availabilities.${field.index}.endTime`}
                          render={({ field }) => (
                            <FormItem>
                              <FormControl>
                                <Input
                                  className="w-24"
                                  aria-label={`${dayOfWeek} End Time ${
                                    labelIndex + 1
                                  }`}
                                  {...field}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <Button
                          type="button"
                          className="size-6 p-1"
                          variant="destructiveGhost"
                          onClick={() => removeAvailability(field.index)}
                        >
                          <X />
                        </Button>
                      </div>
                      <FormMessage>
                        {
                          form.formState.errors.availabilities?.at?.(
                            field.index,
                          )?.root?.message
                        }
                      </FormMessage>
                      <FormMessage>
                        {
                          form.formState.errors.availabilities?.at?.(
                            field.index,
                          )?.startTime?.message
                        }
                      </FormMessage>
                      <FormMessage>
                        {
                          form.formState.errors.availabilities?.at?.(
                            field.index,
                          )?.endTime?.message
                        }
                      </FormMessage>
                    </div>
                  ),
                )}
              </div>
            </Fragment>
          ))}
        </div>

        <div className="flex gap-2 justify-end">
          <Button disabled={form.formState.isSubmitting} type="submit">
            Save
          </Button>
        </div>
      </form>
    </Form>
  );
}
