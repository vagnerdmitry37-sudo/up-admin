import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  ValidatorFn,
} from '@angular/forms';
import { TranslocoPipe } from '@jsverse/transloco';
import { DateTimeField } from '@shared/form-fields/date-time-field/date-time-field';
import { FormSection } from '@shared/form-section/form-section';
import { Row } from '@shared/row/row';
import { isAfter } from 'date-fns';

export interface ActivePeriodDates {
  activeFrom: Date | null;
  activeTo: Date | null;
}

export type ActivePeriodGroup = FormGroup<{
  activeFrom: FormControl<Date | null>;
  activeTo: FormControl<Date | null>;
}>;

const setError = (control: AbstractControl, error: string, failed: boolean) => {
  if (failed !== control.hasError(error)) {
    control.setErrors(failed ? { [error]: true } : null);
  }
};

const checksActivePeriodOrder: ValidatorFn = (group) => {
  const activeFrom = group.get('activeFrom');
  const activeTo = group.get('activeTo');
  if (activeFrom && activeTo) {
    const from = activeFrom.value as Date | null;
    const to = activeTo.value as Date | null;
    setError(activeTo, 'activePeriodOrder', from !== null && to !== null && isAfter(from, to));
  }
  return null;
};

export const activePeriodGroup = (formBuilder: NonNullableFormBuilder): ActivePeriodGroup =>
  formBuilder.group(
    {
      activeFrom: formBuilder.control<Date | null>(null),
      activeTo: formBuilder.control<Date | null>(null),
    },
    { validators: checksActivePeriodOrder },
  );

@Component({
  selector: 'app-active-period',
  imports: [TranslocoPipe, DateTimeField, FormSection, Row],
  templateUrl: './active-period.html',
  styles: ':host { display: contents; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActivePeriod {
  form = input.required<ActivePeriodGroup>();
}
