import { MvpSchedule, MvpScheduleAvailability, UpdateMvpScheduleRequest } from '@core/api/models';

export interface MvpSchedule2FormValue {
  availability: MvpScheduleAvailability | null;
  durationMinutes: number | null;
}

export const toMvpSchedule2FormValue = (schedule: MvpSchedule | null): MvpSchedule2FormValue => ({
  availability: schedule?.availability ?? null,
  durationMinutes: schedule?.durationMinutes ?? null,
});

export const toUpdateMvpScheduleRequest = (
  availability: MvpScheduleAvailability,
  value: MvpSchedule2FormValue,
): UpdateMvpScheduleRequest => ({
  availability,
  activeFrom: null,
  activeTo: null,
  durationMinutes: value.durationMinutes,
  dailyDepartureTimes: [],
  weekdayDepartures: [],
  dateDepartures: [],
  exclusions: [],
});
