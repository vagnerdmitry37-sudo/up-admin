import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  model,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder } from '@angular/forms';
import { SearchField } from '@shared/form-fields/search-field/search-field';
import { of } from 'rxjs';

const TIME_OF_DAY_LENGTH = 5;
const MINUTES_PER_DAY = 24 * 60;
const MINUTE_STEP = 5;

const toTimeOfDay = (time: string) => time.slice(0, TIME_OF_DAY_LENGTH);

const twoDigits = (number: number) => String(number).padStart(2, '0');

const TIMES = Array.from({ length: MINUTES_PER_DAY / MINUTE_STEP }, (_, index) => {
  const minutes = index * MINUTE_STEP;
  return `${twoDigits(Math.floor(minutes / 60))}:${twoDigits(minutes % 60)}`;
});

const isSameTimes = (first: string[], second: string[]) =>
  first.length === second.length && first.every((time, index) => time === second[index]);

@Component({
  selector: 'app-departure-times',
  imports: [SearchField],
  templateUrl: './departure-times.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DepartureTimes {
  value = model<string[]>([]);
  heading = input('Departure times');

  control = inject(NonNullableFormBuilder).control<string[] | null>([]);

  searchTimes = (query: string) => of(TIMES.filter((time) => time.includes(query.trim())));

  timeLabel = (time: string) => time;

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
