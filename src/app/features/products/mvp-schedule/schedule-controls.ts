import { AbstractControl, FormArray, FormControl, NonNullableFormBuilder } from '@angular/forms';
import { keepsOneEmptyEntryLast } from './growing-list';
import { DepartureTimes } from './schedule-values';

export type DepartureTimesArray = FormArray<FormControl<string | null>>;

export const setError = (control: AbstractControl | undefined, error: string, failed: boolean) => {
  if (control && failed !== control.hasError(error)) {
    control.setErrors(failed ? { [error]: true } : null);
  }
};

export const departureTimesArray = (
  formBuilder: NonNullableFormBuilder,
  times: DepartureTimes = [],
): DepartureTimesArray => {
  const departureTimeControl = (time: string | null) => formBuilder.control<string | null>(time);
  const entries = formBuilder.array(times.map(departureTimeControl));
  keepsOneEmptyEntryLast({
    entries,
    isEmpty: (entry) => entry.value === null,
    newEntry: () => departureTimeControl(null),
  });
  return entries;
};
