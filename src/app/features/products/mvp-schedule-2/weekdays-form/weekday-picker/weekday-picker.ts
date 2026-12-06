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
import { DayOfWeek } from '@core/api/models';
import { ReferenceDataService } from '@core/reference-data.service';
import { SelectButtonField } from '@shared/form-fields/select-button-field/select-button-field';

const isSameDays = (first: DayOfWeek[], second: DayOfWeek[]) =>
  first.length === second.length && first.every((day) => second.includes(day));

@Component({
  selector: 'app-weekday-picker',
  imports: [SelectButtonField],
  templateUrl: './weekday-picker.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeekdayPicker {
  value = model<DayOfWeek[]>([]);

  daysOfWeek = inject(ReferenceDataService).daysOfWeek;

  private formBuilder = inject(NonNullableFormBuilder);

  control = this.formBuilder.control<DayOfWeek[] | null>([], Validators.required);

  private status = toSignal(this.control.statusChanges, {
    initialValue: this.control.status,
  });

  valid = computed(() => this.status() === 'VALID');

  constructor() {
    effect(() => {
      const value = this.value();
      untracked(() => {
        if (!isSameDays(value, this.control.value ?? [])) {
          this.control.setValue(value);
        }
      });
    });

    this.control.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((days) => this.value.set(days ?? []));
  }
}
