import { DayOfWeek } from '@core/api/models';

export interface RunningDays {
  readonly minDate: Date | null;
  readonly maxDate: Date | null;
  readonly disabledDays: number[];
  readonly disabledDates: Date[];
}

export type DepartureTimesOn = (date: Date) => string[];

export const WEEKDAY_BY_INDEX: readonly DayOfWeek[] = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export const NO_LIMITS: RunningDays = {
  minDate: null,
  maxDate: null,
  disabledDays: [],
  disabledDates: [],
};

const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

export const sameDay = (a: Date, b: Date) => dayKey(a) === dayKey(b);

const nextDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);

export const daysBetweenExcept = (first: Date, last: Date, kept: Date[]) => {
  const keptKeys = new Set(kept.map(dayKey));
  const days: Date[] = [];
  for (let day = first; day <= last; day = nextDay(day)) {
    if (!keptKeys.has(dayKey(day))) {
      days.push(day);
    }
  }
  return days;
};

export const departureTimesBetween = (
  departureTimesOn: DepartureTimesOn,
  dates: (Date | null)[] | null,
): string[] => {
  const first = dates?.[0];
  const last = dates?.[1] ?? first;
  if (!first || !last) {
    return [];
  }
  const times = new Set<string>();
  for (let day = first; day <= last; day = nextDay(day)) {
    departureTimesOn(day).forEach((time) => times.add(time));
  }
  return [...times].sort();
};
