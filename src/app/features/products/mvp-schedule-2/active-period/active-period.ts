import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  model,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, NonNullableFormBuilder, ValidatorFn } from '@angular/forms';
import { MvpSchedule } from '@core/api/models';
import { format, isAfter, parseISO, startOfToday } from 'date-fns';
import { DateTimeField } from '@shared/form-fields/date-time-field/date-time-field';
import { FormSection } from '@shared/form-section/form-section';
import { Row } from '@shared/row/row';

export interface ActivePeriodValue {
  activeFrom: string | null;
  activeTo: string | null;
}

interface ActivePeriodDates {
  activeFrom: Date | null;
  activeTo: Date | null;
}

const ISO_DATE = 'yyyy-MM-dd';

const toIsoDate = (date: Date | null) => (date ? format(date, ISO_DATE) : null);

const toLocalDate = (isoDate: string | null) => (isoDate ? parseISO(isoDate) : null);

const toDates = (value: ActivePeriodValue): ActivePeriodDates => ({
  activeFrom: toLocalDate(value.activeFrom),
  activeTo: toLocalDate(value.activeTo),
});

const toValue = (dates: ActivePeriodDates): ActivePeriodValue => ({
  activeFrom: toIsoDate(dates.activeFrom),
  activeTo: toIsoDate(dates.activeTo),
});

const isSameValue = (first: ActivePeriodValue, second: ActivePeriodValue) =>
  first.activeFrom === second.activeFrom && first.activeTo === second.activeTo;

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

export const activePeriodFromSchedule = (schedule: MvpSchedule | null): ActivePeriodValue => ({
  activeFrom: schedule?.activeFrom ?? toIsoDate(startOfToday()),
  activeTo: schedule?.activeTo ?? null,
});

@Component({
  selector: 'app-active-period',
  imports: [DateTimeField, FormSection, Row],
  templateUrl: './active-period.html',
  styles: ':host { display: contents; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActivePeriod {
  value = model<ActivePeriodValue>(activePeriodFromSchedule(null));

  private formBuilder = inject(NonNullableFormBuilder);

  form = this.formBuilder.group(
    {
      activeFrom: this.formBuilder.control<Date | null>(null),
      activeTo: this.formBuilder.control<Date | null>(null),
    },
    { validators: checksActivePeriodOrder },
  );

  private status = toSignal(this.form.statusChanges, {
    initialValue: this.form.status,
  });

  valid = computed(() => this.status() === 'VALID');

  private currentValue = () => toValue(this.form.getRawValue());

  constructor() {
    effect(() => {
      const value = this.value();
      untracked(() => {
        if (!isSameValue(value, this.currentValue())) {
          this.form.setValue(toDates(value));
        }
      });
    });

    this.form.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.value.set(this.currentValue()));
  }
}
