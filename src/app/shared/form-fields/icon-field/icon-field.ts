import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl } from '@angular/forms';
import { TranslocoPipe } from '@jsverse/transloco';
import { SelectField } from '../select-field/select-field';
import { iconOptions } from './icon-options';

@Component({
  selector: 'app-icon-field',
  imports: [TranslocoPipe, SelectField],
  template: `
    <app-select-field
      [label]="label() ?? ('fields.icon' | transloco)"
      [control]="control()"
      [options]="options"
      [withIcons]="true"
      [searchable]="true"
      [messages]="messages() ?? { required: ('validation.icon' | transloco) }"
    />
  `,
  styles: ':host { display: contents; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconField {
  label = input<string>();
  control = input.required<FormControl<string>>();
  messages = input<Record<string, string>>();

  options = iconOptions;
}
