import { eachMinuteOfInterval, parse } from "date-fns";
import { timeToMinutes } from "./formatters";
import { getDayOfWeek, splitRange } from "./utils";

type SchedPops = {
  id: string;
  dayOfWeek: string;
  userId: string;
  availRange: string;
}[];

export function getStartTimes(sched: SchedPops, selectedDate: string) {
  const selectedDay = getDayOfWeek(selectedDate);
  const validTimes = sched.filter((s) => s.dayOfWeek === selectedDay);
  const timeRange = validTimes.flatMap((t) => t.availRange);

  timeRange.sort((a, b) => {
    const { startTime: aStart } = splitRange(a);
    const { startTime: bStart } = splitRange(b);

    if (timeToMinutes(aStart) < timeToMinutes(bStart)) return -1;
    if (timeToMinutes(aStart) > timeToMinutes(bStart)) return 1;
    return 0;
  });
  let startTimesArr: Date[] = [];
  timeRange.forEach((t) => {
    const { startTime, endTime } = splitRange(t);

    const timeSlotArr = eachMinuteOfInterval(
      {
        start: new Date(`${selectedDate}T${startTime}`),
        end: new Date(`${selectedDate}T${endTime}`),
      },
      { step: 15 },
    );
    if (
      startTimesArr.length > 0 &&
      timeSlotArr[0].getTime() ==
        startTimesArr[startTimesArr.length - 1].getTime()
    ) {
      console.log("true");
      timeSlotArr.shift();
    }
    startTimesArr.push(...timeSlotArr);
  });
  return startTimesArr;
}

export function getEndTimes(
  sched: SchedPops,
  selectedStartTime: string,
  startTimes: Date[],
  selectedDate: string,
) {
  const endRange = sched.reduce(
    (acc, s) => {
      const { startTime, endTime } = splitRange(s.availRange);
      const sTime = timeToMinutes(selectedStartTime);
      if (
        !(timeToMinutes(startTime) <= sTime && timeToMinutes(endTime) >= sTime)
      )
        return acc;

      const endDate = new Date(`${selectedDate}T${endTime}`);
      acc.push({
        end: endDate,
      });

      return acc;
    },
    [] as { end: Date }[],
  );

  const selectedStartDate = parse(
    `${selectedDate} ${selectedStartTime}`,
    "yyyy-MM-dd HH:mm",
    new Date(),
  );
  return startTimes.filter(
    (t) => selectedStartDate < t && t <= endRange[0].end,
  );
}
