import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, NonNullableFormBuilder } from '@angular/forms';
import { Chip } from '@openng/optimus-ui/chip';
import { setHours, startOfToday } from 'date-fns';
import { startWith, switchMap } from 'rxjs';
import { TimeField } from '../time-field/time-field';

const TIME_OF_DAY_LENGTH = 5;
const FIRST_SHOWN_HOUR = 9;

const toTimeOfDay = (time: string) => time.slice(0, TIME_OF_DAY_LENGTH);

const sortedUniqueTimes = (times: string[]) => [...new Set(times.map(toTimeOfDay))].sort();

@Component({
  selector: 'app-multi-time-field',
  imports: [Chip, TimeField],
  templateUrl: './multi-time-field.html',
  styleUrl: './multi-time-field.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MultiTimeField {
  label = input.required<string>();
  control = input.required<FormControl<string[] | null>>();
  placeholder = input('Add time');
  emptyText = input('No times');
  stepMinute = input(5);

  firstShownTime = setHours(startOfToday(), FIRST_SHOWN_HOUR);

  picker = inject(NonNullableFormBuilder).control<string | null>(null);

  times = toSignal(
    toObservable(this.control).pipe(
      switchMap((control) => control.valueChanges.pipe(startWith(control.value))),
    ),
    { initialValue: [] as string[] | null },
  );

  shownTimes = computed(() => sortedUniqueTimes(this.times() ?? []));

  addPickedTime = () => {
    const picked = this.picker.value;
    if (picked) {
      this.setTimes([...this.shownTimes(), picked]);
      this.picker.reset(null);
    }
  };

  removeTime = (time: string) => this.setTimes(this.shownTimes().filter((each) => each !== time));

  private setTimes = (times: string[]) => {
    const control = this.control();
    control.setValue(sortedUniqueTimes(times));
    control.markAsDirty();
    control.markAsTouched();
  };
}
