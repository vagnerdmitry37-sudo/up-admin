import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, NonNullableFormBuilder } from '@angular/forms';
import { MultiTimeField } from '@shared/form-fields/multi-time-field/multi-time-field';
import { FormSection } from '@shared/form-section/form-section';
import { format, parseISO } from 'date-fns';
import { Duration } from '../duration/duration';
import { OverrideValue, Overrides } from '../overrides/overrides';
import { DatesPicker } from './dates-picker/dates-picker';

const toHeading = (isoDate: string) => format(parseISO(isoDate), 'EEE, d MMM yyyy');

@Component({
  selector: 'app-specific-dates-schedule',
  imports: [MultiTimeField, DatesPicker, Duration, Overrides, FormSection],
  templateUrl: './specific-dates-schedule.html',
  styles: ':host { display: contents; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpecificDatesSchedule {
  durationMinutes = signal<number | null>(null);
  dates = signal<string[]>([]);
  overrides = signal<OverrideValue[]>([]);

  private formBuilder = inject(NonNullableFormBuilder);

  departureTimeControls = this.formBuilder.record<FormControl<string[] | null>>({});

  timesControl = (key: string) => {
    if (!this.departureTimeControls.contains(key)) {
      this.departureTimeControls.addControl(key, this.formBuilder.control<string[] | null>([]), {
        emitEvent: false,
      });
    }
    return this.departureTimeControls.controls[key];
  };

  selectedDates = computed(() =>
    this.dates().map((date) => ({ value: date, heading: toHeading(date) })),
  );
}
