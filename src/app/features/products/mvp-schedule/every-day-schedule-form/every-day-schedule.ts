import { FormGroup, NonNullableFormBuilder } from '@angular/forms';
import { MvpSchedule, UpdateMvpScheduleRequest } from '@core/api/models';
import {
  ActivePeriodControls,
  ActivePeriodFormValue,
  activePeriodControls,
  checksActivePeriodOrder,
  toActivePeriodFormValue,
  toActivePeriodRequest,
} from '../active-period-section/active-period';
import { DepartureTimesArray, departureTimesArray } from '../schedule-controls';
import { NO_LIMITS, RunningDays } from '../scheduled-days';
import { DepartureTimes, pickedTimes, withEmptyEntry, toTimeOfDay } from '../schedule-values';

export interface EveryDayFormValue extends ActivePeriodFormValue {
  departureTimes: DepartureTimes;
}

export type EveryDayGroup = FormGroup<
  ActivePeriodControls & { departureTimes: DepartureTimesArray }
>;

export const toEveryDayFormValue = (schedule: MvpSchedule | null): EveryDayFormValue => ({
  ...toActivePeriodFormValue(schedule),
  departureTimes: withEmptyEntry<string | null>(
    (schedule?.dailyDepartureTimes ?? []).map(toTimeOfDay),
    null,
  ),
});

export const everyDayGroup = (
  formBuilder: NonNullableFormBuilder,
  value: EveryDayFormValue,
): EveryDayGroup =>
  formBuilder.group(
    {
      ...activePeriodControls(formBuilder, value),
      departureTimes: departureTimesArray(formBuilder, value.departureTimes),
    },
    { validators: [checksActivePeriodOrder] },
  );

export const toEveryDayRequest = (value: EveryDayFormValue): Partial<UpdateMvpScheduleRequest> => ({
  ...toActivePeriodRequest(value),
  dailyDepartureTimes: pickedTimes(value.departureTimes),
});

export const everyDayRunningDays = (value: EveryDayFormValue): RunningDays => ({
  ...NO_LIMITS,
  minDate: value.activeFrom,
  maxDate: value.activeTo,
});

export const everyDayDepartureTimesOn = (value: EveryDayFormValue): string[] =>
  pickedTimes(value.departureTimes);
