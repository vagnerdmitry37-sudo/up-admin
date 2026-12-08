import { Schedule, ScheduleAvailability, UpdateScheduleRequest } from '@core/api/models';

export interface ScheduleFormValue {
  availability: ScheduleAvailability | null;
}

export const toScheduleFormValue = (schedule: Schedule | null): ScheduleFormValue => ({
  availability: schedule?.availability ?? 'Weekdays',
});

export const toUpdateScheduleRequest = (
  availability: ScheduleAvailability,
): UpdateScheduleRequest => ({
  availability,
  activeFrom: null,
  activeTo: null,
  durationMinutes: null,
  dailyDepartureTimes: [],
  weekdayDepartures: [],
  overrides: [],
});
