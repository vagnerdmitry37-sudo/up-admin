import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { TranslocoPipe } from '@jsverse/transloco';
import { asapScheduler, map, observeOn, startWith, switchMap } from 'rxjs';
import { MultiSelectField, MultiSelectOption } from '../multi-select-field/multi-select-field';

const MINUTES_PER_DAY = 24 * 60;
const STEP_MINUTES = 5;

const twoDigits = (value: number) => String(value).padStart(2, '0');

const toTimeOption = (time: string): MultiSelectOption<string> => ({
  value: time,
  label: time,
  filterText: time.replace(':', ''),
});

const TIMES_OF_DAY = Array.from({ length: MINUTES_PER_DAY / STEP_MINUTES }, (_, index) => {
  const minutes = index * STEP_MINUTES;
  return `${twoDigits(Math.floor(minutes / 60))}:${twoDigits(minutes % 60)}`;
});

const isSorted = (times: string[]) =>
  times.every((time, index) => index === 0 || times[index - 1] <= time);

@Component({
  selector: 'app-multi-time-field',
  imports: [MultiSelectField, TranslocoPipe],
  template: `
    <app-multi-select-field
      [label]="label()"
      [placeholder]="placeholder()"
      [filterPlaceholder]="'fields.timeFormat' | transloco"
      [options]="options()"
      [control]="control()"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MultiTimeField {
  label = input.required<string>();
  control = input.required<FormControl<string[] | null>>();
  placeholder = input<string>();

  private times = toSignal(
    toObservable(this.control).pipe(
      switchMap((control) => control.valueChanges.pipe(startWith(control.value))),
    ),
    { initialValue: null },
  );

  options = computed(() => {
    const times = new Set([...TIMES_OF_DAY, ...(this.times() ?? [])]);
    return [...times].sort().map(toTimeOption);
  });

  constructor() {
    toObservable(this.control)
      .pipe(
        switchMap((control) =>
          control.valueChanges.pipe(
            startWith(control.value),
            map((times) => ({ control, times })),
            observeOn(asapScheduler),
          ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe(({ control, times }) => {
        if (times && !isSorted(times)) {
          control.setValue([...times].sort());
        }
      });
  }
}
