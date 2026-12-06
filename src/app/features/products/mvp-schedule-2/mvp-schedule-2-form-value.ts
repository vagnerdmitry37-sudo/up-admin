import { MvpSchedule, MvpScheduleAvailability, UpdateMvpScheduleRequest } from '@core/api/models';

export interface MvpSchedule2FormValue {
  availability: MvpScheduleAvailability | null;
}

export const toMvpSchedule2FormValue = (schedule: MvpSchedule | null): MvpSchedule2FormValue => ({
  availability: schedule?.availability ?? null,
});

export const toUpdateMvpScheduleRequest = (
  availability: MvpScheduleAvailability,
): UpdateMvpScheduleRequest => ({
  availability,
  activeFrom: null,
  activeTo: null,
  durationMinutes: null,
  dailyDepartureTimes: [],
  weekdayDepartures: [],
  dateDepartures: [],
  exclusions: [],
});
