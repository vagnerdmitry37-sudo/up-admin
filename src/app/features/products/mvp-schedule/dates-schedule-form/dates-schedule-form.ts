import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DateTimeField } from '@shared/form-fields/date-time-field/date-time-field';
import { TimeField } from '@shared/form-fields/time-field/time-field';
import { FormSection } from '@shared/form-section/form-section';
import { DatesGroup } from './dates-schedule';

@Component({
  selector: 'app-dates-schedule-form',
  imports: [DateTimeField, FormSection, TimeField],
  templateUrl: './dates-schedule-form.html',
  styleUrl: './dates-schedule-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DatesScheduleForm {
  readonly group = input.required<DatesGroup>();
}
