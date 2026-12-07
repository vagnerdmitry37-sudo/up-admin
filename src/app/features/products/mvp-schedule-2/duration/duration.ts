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
import { MvpSchedule } from '@core/api/models';
import { NumberField } from '@shared/form-fields/number-field/number-field';

const MIN_DURATION_MINUTES = 1;
const MAX_DURATION_MINUTES = 10080;

export const durationFromSchedule = (schedule: MvpSchedule | null) =>
  schedule?.durationMinutes ?? null;

@Component({
  selector: 'app-duration',
  imports: [NumberField],
  templateUrl: './duration.html',
  styles: ':host { display: contents; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Duration {
  value = model<number | null>(null);

  minDurationMinutes = MIN_DURATION_MINUTES;

  private formBuilder = inject(NonNullableFormBuilder);

  control = this.formBuilder.control<number | null>(null, [
    Validators.min(MIN_DURATION_MINUTES),
    Validators.max(MAX_DURATION_MINUTES),
  ]);

  private status = toSignal(this.control.statusChanges, {
    initialValue: this.control.status,
  });

  valid = computed(() => this.status() === 'VALID');

  constructor() {
    effect(() => {
      const value = this.value();
      untracked(() => {
        if (value !== this.control.value) {
          this.control.setValue(value);
        }
      });
    });

    this.control.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((value) => this.value.set(value));
  }
}
