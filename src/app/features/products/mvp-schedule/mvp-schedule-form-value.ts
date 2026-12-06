import {
  DayOfWeek,
  MvpSchedule,
  MvpScheduleAvailability,
  MvpScheduleExclusionRequest,
  UpdateMvpScheduleRequest,
} from '@core/api/models';
import {
  DatesFormValue,
  datesDepartureTimesOn,
  datesRunningDays,
  toDatesFormValue,
  toDatesRequest,
} from './dates-schedule-form/dates-schedule';
import {
  EveryDayFormValue,
  everyDayDepartureTimesOn,
  everyDayRunningDays,
  toEveryDayFormValue,
  toEveryDayRequest,
} from './every-day-schedule-form/every-day-schedule';
import { toIsoDate, toLocalDate, withEmptyEntry } from './schedule-values';
import { DepartureTimesOn, NO_LIMITS, RunningDays, departureTimesBetween } from './scheduled-days';
import {
  WeekdaysFormValue,
  toWeekdaysFormValue,
  toWeekdaysRequest,
  weekdaysDepartureTimesOn,
  weekdaysRunningDays,
} from './weekdays-schedule-form/weekdays-schedule';
import { toTimeOfDay } from '../time-of-day';

export interface ExclusionFormValue {
  dates: (Date | null)[] | null;
  departureTime: string | null;
}

export interface MvpScheduleFormValue {
  availability: MvpScheduleAvailability | null;
  durationMinutes: number | null;
  everyDay: EveryDayFormValue;
  weekdays: WeekdaysFormValue;
  dates: DatesFormValue;
  exclusions: ExclusionFormValue[];
}

export type SavableMvpScheduleFormValue = MvpScheduleFormValue & {
  availability: MvpScheduleAvailability;
};

export const emptyExclusion = (): ExclusionFormValue => ({
  dates: null,
  departureTime: null,
});

const toExclusionFormValues = (exclusions: MvpSchedule['exclusions']): ExclusionFormValue[] =>
  withEmptyEntry(
    exclusions.map((exclusion) => ({
      dates: [toLocalDate(exclusion.from), toLocalDate(exclusion.to)],
      departureTime: toTimeOfDay(exclusion.departureTime),
    })),
    emptyExclusion(),
  );

export const toMvpScheduleFormValue = (
  schedule: MvpSchedule | null,
  daysOfWeek: DayOfWeek[],
): MvpScheduleFormValue => ({
  availability: schedule?.availability ?? null,
  durationMinutes: schedule?.durationMinutes ?? null,
  everyDay: toEveryDayFormValue(schedule),
  weekdays: toWeekdaysFormValue(schedule, daysOfWeek),
  dates: toDatesFormValue(schedule),
  exclusions: toExclusionFormValues(schedule?.exclusions ?? []),
});

const toExclusionRequests = (exclusions: ExclusionFormValue[]): MvpScheduleExclusionRequest[] =>
  exclusions.flatMap(({ dates, departureTime }) => {
    const from = dates?.[0];
    const to = dates?.[1] ?? from;
    return from && to ? [{ from: toIsoDate(from), to: toIsoDate(to), departureTime }] : [];
  });

interface AvailabilitySchedule {
  readonly toRequest: () => Partial<UpdateMvpScheduleRequest>;
  readonly runningDays: () => RunningDays;
  readonly departureTimesOn: DepartureTimesOn;
}

const availabilitySchedules = (
  value: MvpScheduleFormValue,
): Record<MvpScheduleAvailability, AvailabilitySchedule> => ({
  EveryDay: {
    toRequest: () => toEveryDayRequest(value.everyDay),
    runningDays: () => everyDayRunningDays(value.everyDay),
    departureTimesOn: () => everyDayDepartureTimesOn(value.everyDay),
  },
  Weekdays: {
    toRequest: () => toWeekdaysRequest(value.weekdays),
    runningDays: () => weekdaysRunningDays(value.weekdays),
    departureTimesOn: (date) => weekdaysDepartureTimesOn(value.weekdays, date),
  },
  Dates: {
    toRequest: () => toDatesRequest(value.dates),
    runningDays: () => datesRunningDays(value.dates),
    departureTimesOn: (date) => datesDepartureTimesOn(value.dates, date),
  },
});

export const runningDays = (value: MvpScheduleFormValue): RunningDays =>
  value.availability ? availabilitySchedules(value)[value.availability].runningDays() : NO_LIMITS;

export const departureTimesInRange = (
  value: MvpScheduleFormValue,
  dates: (Date | null)[] | null,
): string[] =>
  value.availability
    ? departureTimesBetween(
        availabilitySchedules(value)[value.availability].departureTimesOn,
        dates,
      )
    : [];

export const toUpdateMvpScheduleRequest = (
  value: SavableMvpScheduleFormValue,
): UpdateMvpScheduleRequest => ({
  availability: value.availability,
  activeFrom: null,
  activeTo: null,
  durationMinutes: value.durationMinutes,
  dailyDepartureTimes: [],
  weekdayDepartures: [],
  dateDepartures: [],
  exclusions: toExclusionRequests(value.exclusions),
  ...availabilitySchedules(value)[value.availability].toRequest(),
});
