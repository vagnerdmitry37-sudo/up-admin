import { FormControl, FormGroup, NonNullableFormBuilder, ValidatorFn } from '@angular/forms';
import { MvpSchedule } from '@core/api/models';
import { setError } from '../schedule-controls';
import { toLocalDate, toOptionalIsoDate, today } from '../schedule-values';

export interface ActivePeriodFormValue {
  activeFrom: Date | null;
  activeTo: Date | null;
}

export interface ActivePeriodControls {
  activeFrom: FormControl<Date | null>;
  activeTo: FormControl<Date | null>;
}

export const toActivePeriodFormValue = (schedule: MvpSchedule | null): ActivePeriodFormValue => ({
  activeFrom: toLocalDate(schedule?.activeFrom ?? null) ?? today(),
  activeTo: toLocalDate(schedule?.activeTo ?? null),
});

export const activePeriodControls = (
  formBuilder: NonNullableFormBuilder,
  value: ActivePeriodFormValue,
): ActivePeriodControls => ({
  activeFrom: formBuilder.control<Date | null>(value.activeFrom),
  activeTo: formBuilder.control<Date | null>(value.activeTo),
});

export const checksActivePeriodOrder: ValidatorFn = (control) => {
  const { activeFrom, activeTo } = (control as FormGroup<ActivePeriodControls>).controls;
  const from = activeFrom.value;
  const to = activeTo.value;
  setError(activeTo, 'activePeriodOrder', from !== null && to !== null && from > to);
  return null;
};

export const toActivePeriodRequest = (value: ActivePeriodFormValue) => ({
  activeFrom: toOptionalIsoDate(value.activeFrom),
  activeTo: toOptionalIsoDate(value.activeTo),
});
