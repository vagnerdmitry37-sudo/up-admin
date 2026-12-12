import { ScheduledDeparture } from '@core/api/models';
import { TIMES_OF_DAY } from '@shared/times-of-day/times-of-day';
import { addDays, eachDayOfInterval, format, startOfToday } from 'date-fns';

const BOOKING_WINDOW_DAYS = 365;

export interface BookingWindow {
  from: Date;
  to: Date;
}

export const bookingWindow = (): BookingWindow => {
  const from = startOfToday();
  return { from, to: addDays(from, BOOKING_WINDOW_DAYS) };
};

export const toIsoDate = (date: Date) => format(date, 'yyyy-MM-dd');

export const toTimeOfDay = (time: string) => time.slice(0, 5);

export const datesWithoutDepartures = (
  departures: readonly ScheduledDeparture[],
  window: BookingWindow,
) => {
  const runningDates = new Set(departures.map((departure) => departure.date));
  return eachDayOfInterval({ start: window.from, end: window.to }).filter(
    (day) => !runningDates.has(toIsoDate(day)),
  );
};

export const departureTimeOptions = (
  departures: readonly ScheduledDeparture[],
  date: Date | null,
  selectedTime: string | null,
) => {
  const isoDate = date ? toIsoDate(date) : undefined;
  const times = departures
    .filter((departure) => departure.date === isoDate)
    .map((departure) => departure.time);
  const hasNoFixedStart = times.some((time) => time === null);
  const startTimes = hasNoFixedStart
    ? TIMES_OF_DAY
    : times.flatMap((time) => (time ? [toTimeOfDay(time)] : []));
  const options = new Set(selectedTime ? [...startTimes, selectedTime] : startTimes);
  return [...options].sort().map((time) => ({ value: time, label: time }));
};
