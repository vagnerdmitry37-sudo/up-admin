import { FormControl, FormRecord, NonNullableFormBuilder, Validators } from '@angular/forms';
import { DayOfWeek, Schedule, ScheduleAvailability, UpdateScheduleRequest } from '@core/api/models';
import { format, parseISO, startOfToday } from 'date-fns';
import { ActivePeriodDates, activePeriodGroup } from './active-period/active-period';
import { DURATION_VALIDATORS } from './duration/duration';
import { OverrideValue } from './overrides/overrides';
import { toTimeOfDay } from './time-options';

export const DAYS_OF_WEEK: DayOfWeek[] = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export type WeekdayDepartureTimes = Record<DayOfWeek, string[] | null>;

export interface ScheduleFormValue {
  availability: ScheduleAvailability | null;
  durationMinutes: number | null;
  activePeriod: ActivePeriodDates;
  dailyDepartureTimes: string[] | null;
  weekdayDepartureTimes: WeekdayDepartureTimes;
  overrides: OverrideValue[];
}

export const scheduleFormGroup = (formBuilder: NonNullableFormBuilder) =>
  formBuilder.group({
    availability: formBuilder.control<ScheduleAvailability | null>(null, Validators.required),
    durationMinutes: formBuilder.control<number | null>(null, DURATION_VALIDATORS),
    activePeriod: activePeriodGroup(formBuilder),
    dailyDepartureTimes: formBuilder.control<string[] | null>([]),
    weekdayDepartureTimes: formBuilder.record<FormControl<string[] | null>>(
      Object.fromEntries(
        DAYS_OF_WEEK.map((day) => [day, formBuilder.control<string[] | null>([])]),
      ),
    ) as FormRecord<FormControl<string[] | null>>,
    overrides: formBuilder.control<OverrideValue[]>([]),
  });

export type ScheduleFormGroup = ReturnType<typeof scheduleFormGroup>;

const toDate = (isoDate: string | null) => (isoDate ? parseISO(isoDate) : null);

const toIsoDate = (date: Date | null) => (date ? format(date, 'yyyy-MM-dd') : null);

const toApiTime = (timeOfDay: string) => `${timeOfDay}:00`;

const toWeekdayDepartureTimes = (schedule: Schedule | null): WeekdayDepartureTimes =>
  Object.fromEntries(
    DAYS_OF_WEEK.map((day) => [
      day,
      (schedule?.weekdayDepartures ?? [])
        .filter((departure) => departure.day === day && departure.departureTime !== null)
        .map((departure) => toTimeOfDay(departure.departureTime ?? '')),
    ]),
  ) as WeekdayDepartureTimes;

export const toScheduleFormValue = (schedule: Schedule | null): ScheduleFormValue => ({
  availability: schedule?.availability ?? 'Weekdays',
  durationMinutes: schedule?.durationMinutes ?? null,
  activePeriod: schedule
    ? { activeFrom: toDate(schedule.activeFrom), activeTo: toDate(schedule.activeTo) }
    : { activeFrom: startOfToday(), activeTo: null },
  dailyDepartureTimes: (schedule?.dailyDepartureTimes ?? []).map(toTimeOfDay),
  weekdayDepartureTimes: toWeekdayDepartureTimes(schedule),
  overrides: (schedule?.overrides ?? []).map((scheduleOverride) => ({
    ...scheduleOverride,
    departureTimes: scheduleOverride.departureTimes.map(toTimeOfDay),
  })),
});

const toOverrideRequests = (overrides: OverrideValue[]) =>
  overrides.map((scheduleOverride) => ({
    ...scheduleOverride,
    departureTimes: scheduleOverride.departureTimes.map(toApiTime),
  }));

const toWeekdayDepartureRequests = (weekdayDepartureTimes: WeekdayDepartureTimes) =>
  DAYS_OF_WEEK.flatMap((day) =>
    (weekdayDepartureTimes[day] ?? []).map((time) => ({ day, departureTime: toApiTime(time) })),
  );

export const toUpdateScheduleRequest = (
  value: ScheduleFormValue & { availability: ScheduleAvailability },
): UpdateScheduleRequest => {
  const runsOnDates = value.availability === 'Dates';
  return {
    availability: value.availability,
    activeFrom: runsOnDates ? null : toIsoDate(value.activePeriod.activeFrom),
    activeTo: runsOnDates ? null : toIsoDate(value.activePeriod.activeTo),
    durationMinutes: value.durationMinutes,
    dailyDepartureTimes:
      value.availability === 'EveryDay' ? (value.dailyDepartureTimes ?? []).map(toApiTime) : [],
    weekdayDepartures:
      value.availability === 'Weekdays'
        ? toWeekdayDepartureRequests(value.weekdayDepartureTimes)
        : [],
    overrides: toOverrideRequests(value.overrides),
  };
};
