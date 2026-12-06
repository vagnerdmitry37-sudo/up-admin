import {
  FormArray,
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  ValidatorFn,
} from '@angular/forms';
import { MvpSchedule, UpdateMvpScheduleRequest } from '@core/api/models';
import { keepsOneEmptyEntryLast } from '../growing-list';
import { setError } from '../schedule-controls';
import { NO_LIMITS, RunningDays, daysBetweenExcept, sameDay } from '../scheduled-days';
import {
  pickedTimes,
  toIsoDate,
  toLocalDate,
  withEmptyEntry,
  toTimeOfDay,
} from '../schedule-values';

export interface DatedDepartureFormValue {
  date: Date | null;
  departureTime: string | null;
}

export interface DatesFormValue {
  departures: DatedDepartureFormValue[];
}

export type DatedDepartureGroup = FormGroup<{
  date: FormControl<Date | null>;
  departureTime: FormControl<string | null>;
}>;

export type DatesGroup = FormGroup<{ departures: FormArray<DatedDepartureGroup> }>;

const emptyDatedDeparture = (): DatedDepartureFormValue => ({ date: null, departureTime: null });

const checksPickedDate: ValidatorFn = (control) => {
  const { departures } = (control as DatesGroup).controls;
  setError(
    departures.at(0)?.controls.date,
    'required',
    departures.controls.every((departure) => departure.controls.date.value === null),
  );
  return null;
};

export const toDatesFormValue = (schedule: MvpSchedule | null): DatesFormValue => ({
  departures: withEmptyEntry(
    (schedule?.dateDepartures ?? []).map((departure) => ({
      date: toLocalDate(departure.date),
      departureTime: toTimeOfDay(departure.departureTime),
    })),
    emptyDatedDeparture(),
  ),
});

const datedDepartureGroup = (
  formBuilder: NonNullableFormBuilder,
  departure: DatedDepartureFormValue,
): DatedDepartureGroup => {
  const date = formBuilder.control<Date | null>(departure.date);
  const departureTime = formBuilder.control<string | null>({
    value: departure.departureTime,
    disabled: departure.date === null,
  });
  const group = formBuilder.group({ date, departureTime });
  group.valueChanges.subscribe(() => {
    if (group.disabled) {
      return;
    }
    if (date.value === null) {
      departureTime.disable({ emitEvent: false });
    } else {
      departureTime.enable({ emitEvent: false });
    }
  });
  return group;
};

export const datesGroup = (
  formBuilder: NonNullableFormBuilder,
  value: DatesFormValue,
): DatesGroup => {
  const departures = formBuilder.array(
    value.departures.map((departure) => datedDepartureGroup(formBuilder, departure)),
  );
  keepsOneEmptyEntryLast({
    entries: departures,
    isEmpty: (entry) => entry.controls.date.value === null,
    newEntry: () => datedDepartureGroup(formBuilder, emptyDatedDeparture()),
  });
  return formBuilder.group({ departures }, { validators: [checksPickedDate] });
};

export const toDatesRequest = (value: DatesFormValue): Partial<UpdateMvpScheduleRequest> => ({
  dateDepartures: value.departures.flatMap(({ date, departureTime }) =>
    date ? [{ date: toIsoDate(date), departureTime }] : [],
  ),
});

const pickedDates = (value: DatesFormValue) =>
  value.departures
    .map((departure) => departure.date)
    .filter((date) => date !== null)
    .sort((a, b) => a.getTime() - b.getTime());

export const datesRunningDays = (value: DatesFormValue): RunningDays => {
  const dates = pickedDates(value);
  const first = dates.at(0);
  const last = dates.at(-1);
  return first && last
    ? {
        ...NO_LIMITS,
        minDate: first,
        maxDate: last,
        disabledDates: daysBetweenExcept(first, last, dates),
      }
    : NO_LIMITS;
};

export const datesDepartureTimesOn = (value: DatesFormValue, date: Date): string[] =>
  pickedTimes(
    value.departures
      .filter((departure) => departure.date && sameDay(departure.date, date))
      .map((departure) => departure.departureTime),
  );
