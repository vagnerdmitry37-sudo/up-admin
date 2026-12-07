import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  model,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder } from '@angular/forms';
import { MultiSelectField } from '@shared/form-fields/multi-select-field/multi-select-field';
import { timeOptions, toTimeOfDay } from '../time-options';

const isSameTimes = (first: string[], second: string[]) =>
  first.length === second.length && first.every((time, index) => time === second[index]);

@Component({
  selector: 'app-departure-times',
  imports: [MultiSelectField],
  templateUrl: './departure-times.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DepartureTimes {
  value = model<string[]>([]);
  heading = input('Departure times');

  control = inject(NonNullableFormBuilder).control<string[] | null>([]);

  options = computed(() => timeOptions(this.value()));

  constructor() {
    effect(() => {
      const times = this.value().map(toTimeOfDay).sort();
      untracked(() => {
        if (!isSameTimes(times, this.control.value ?? [])) {
          this.control.setValue(times);
        }
      });
    });

    this.control.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((times) => this.value.set([...(times ?? [])].sort()));
  }
}
