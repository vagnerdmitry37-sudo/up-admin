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
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { DateTimeField } from '@shared/form-fields/date-time-field/date-time-field';
import { formatISO, parseISO } from 'date-fns';

const toIsoDate = (date: Date) => formatISO(date, { representation: 'date' });

const toIsoDates = (dates: Date[] | null) => [...new Set((dates ?? []).map(toIsoDate))].sort();

const isSameDates = (first: string[], second: string[]) =>
  first.length === second.length && first.every((date, index) => date === second[index]);

@Component({
  selector: 'app-dates-picker',
  imports: [DateTimeField],
  templateUrl: './dates-picker.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatesPicker {
  value = model<string[]>([]);

  private formBuilder = inject(NonNullableFormBuilder);

  control = this.formBuilder.control<Date[] | null>([], Validators.required);

  private status = toSignal(this.control.statusChanges, {
    initialValue: this.control.status,
  });

  valid = computed(() => this.status() === 'VALID');

  constructor() {
    effect(() => {
      const dates = [...this.value()].sort();
      untracked(() => {
        if (!isSameDates(dates, toIsoDates(this.control.value))) {
          this.control.setValue(dates.map((date) => parseISO(date)));
        }
      });
    });

    this.control.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((dates) => this.value.set(toIsoDates(dates)));
  }
}
