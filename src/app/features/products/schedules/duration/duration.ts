import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { NumberField } from '@shared/form-fields/number-field/number-field';

const MIN_DURATION_MINUTES = 1;
const MAX_DURATION_MINUTES = 10080;

export const DURATION_VALIDATORS = [
  Validators.min(MIN_DURATION_MINUTES),
  Validators.max(MAX_DURATION_MINUTES),
];

@Component({
  selector: 'app-duration',
  imports: [NumberField],
  templateUrl: './duration.html',
  styles: ':host { display: contents; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Duration {
  control = input.required<FormControl<number | null>>();

  minDurationMinutes = MIN_DURATION_MINUTES;
}
