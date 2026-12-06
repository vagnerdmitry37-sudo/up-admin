import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { ReferenceDataService } from '@core/reference-data.service';
import { SelectButtonField } from '@shared/form-fields/select-button-field/select-button-field';
import { TimeField } from '@shared/form-fields/time-field/time-field';
import { FormSection } from '@shared/form-section/form-section';
import { startWith, switchMap } from 'rxjs';
import { ActivePeriodSection } from '../active-period-section/active-period-section';
import { WeekdaysGroup } from './weekdays-schedule';

@Component({
  selector: 'app-weekdays-schedule-form',
  imports: [ActivePeriodSection, FormSection, SelectButtonField, TimeField],
  templateUrl: './weekdays-schedule-form.html',
  styleUrl: './weekdays-schedule-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeekdaysScheduleForm {
  readonly group = input.required<WeekdaysGroup>();

  protected readonly daysOfWeek = inject(ReferenceDataService).daysOfWeek;

  private readonly selectedWeekdays = toSignal(
    toObservable(this.group).pipe(
      switchMap(({ controls: { days } }) => days.valueChanges.pipe(startWith(days.value))),
    ),
    { initialValue: [] },
  );
  protected readonly selectedDays = computed(() =>
    this.daysOfWeek().filter((day) => this.selectedWeekdays().includes(day.value)),
  );
}
