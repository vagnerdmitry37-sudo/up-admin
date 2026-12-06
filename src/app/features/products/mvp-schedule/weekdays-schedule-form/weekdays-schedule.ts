import {
  FormControl,
  FormGroup,
  FormRecord,
  NonNullableFormBuilder,
  ValidatorFn,
} from '@angular/forms';
import { DayOfWeek, MvpSchedule, UpdateMvpScheduleRequest } from '@core/api/models';
import {
  ActivePeriodControls,
  ActivePeriodFormValue,
  activePeriodControls,
  checksActivePeriodOrder,
  toActivePeriodFormValue,
  toActivePeriodRequest,
} from '../active-period-section/active-period';
import { DepartureTimesArray, departureTimesArray, setError } from '../schedule-controls';
import { NO_LIMITS, RunningDays, WEEKDAY_BY_INDEX } from '../scheduled-days';
import { DepartureTimes, pickedTimes, withEmptyEntry, toTimeOfDay } from '../schedule-values';

export type WeekdayDepartureTimes = Partial<Record<DayOfWeek, DepartureTimes>>;

export interface WeekdaysFormValue extends ActivePeriodFormValue {
  days: DayOfWeek[];
  departureTimes: WeekdayDepartureTimes;
}

export type WeekdaysGroup = FormGroup<
  ActivePeriodControls & {
    days: FormControl<DayOfWeek[]>;
    departureTimes: FormRecord<DepartureTimesArray>;
  }
>;

const checksDays: ValidatorFn = (control) => {
  const { days } = (control as WeekdaysGroup).controls;
  setError(days, 'required', days.value.length === 0);
  return null;
};

export const toWeekdaysFormValue = (
  schedule: MvpSchedule | null,
  daysOfWeek: DayOfWeek[],
): WeekdaysFormValue => {
  const departures = schedule?.weekdayDepartures ?? [];
  const scheduledDays = new Set(departures.map((departure) => departure.day));
  return {
    ...toActivePeriodFormValue(schedule),
    days: daysOfWeek.filter((day) => scheduledDays.has(day)),
    departureTimes: Object.fromEntries(
      daysOfWeek.map((day) => [
        day,
        withEmptyEntry<string | null>(
          departures
            .filter((departure) => departure.day === day)
            .map((departure) => toTimeOfDay(departure.departureTime))
            .filter((time) => time !== null),
          null,
        ),
      ]),
    ),
  };
};

export const weekdaysGroup = (
  formBuilder: NonNullableFormBuilder,
  value: WeekdaysFormValue,
): WeekdaysGroup => {
  const days = formBuilder.control<DayOfWeek[]>(value.days);
  const departureTimes = formBuilder.record<DepartureTimesArray>(
    Object.fromEntries(
      Object.entries(value.departureTimes).map(([day, times]) => [
        day,
        departureTimesArray(formBuilder, times),
      ]),
    ),
  );
  days.valueChanges.subscribe((selectedDays) => {
    for (const [day, times] of Object.entries(departureTimes.controls)) {
      if (!selectedDays.includes(day as DayOfWeek) && times.value.some((time) => time !== null)) {
        times.clear();
      }
    }
  });
  return formBuilder.group(
    { ...activePeriodControls(formBuilder, value), days, departureTimes },
    { validators: [checksActivePeriodOrder, checksDays] },
  );
};

export const toWeekdaysRequest = (value: WeekdaysFormValue): Partial<UpdateMvpScheduleRequest> => ({
  ...toActivePeriodRequest(value),
  weekdayDepartures: value.days.flatMap((day) => {
    const times: (string | null)[] = pickedTimes(value.departureTimes[day]);
    return (times.length > 0 ? times : [null]).map((departureTime) => ({ day, departureTime }));
  }),
});

export const weekdaysRunningDays = (value: WeekdaysFormValue): RunningDays => ({
  ...NO_LIMITS,
  minDate: value.activeFrom,
  maxDate: value.activeTo,
  disabledDays: WEEKDAY_BY_INDEX.flatMap((weekday, index) =>
    value.days.includes(weekday) ? [] : [index],
  ),
});

export const weekdaysDepartureTimesOn = (value: WeekdaysFormValue, date: Date): string[] => {
  const weekday = WEEKDAY_BY_INDEX[date.getDay()];
  return value.days.includes(weekday) ? pickedTimes(value.departureTimes[weekday]) : [];
};
