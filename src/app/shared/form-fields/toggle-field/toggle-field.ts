import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ToggleSwitch } from '@openng/optimus-ui/toggleswitch';
import { FormField, formFieldHost } from '../form-field';

@Component({
  selector: 'app-toggle-field',
  imports: [ReactiveFormsModule, ToggleSwitch],
  hostDirectives: [formFieldHost],
  templateUrl: './toggle-field.html',
  styleUrl: './toggle-field.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToggleField {
  readonly hint = input('');

  protected readonly field = inject(FormField);
}
