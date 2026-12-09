import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl } from '@angular/forms';
import { SelectField } from '../select-field/select-field';
import { iconOptions } from './icon-options';

@Component({
  selector: 'app-icon-field',
  imports: [SelectField],
  template: `
    <app-select-field
      [label]="label()"
      [control]="control()"
      [options]="options"
      [withIcons]="true"
      [searchable]="true"
      [messages]="messages()"
    />
  `,
  styles: ':host { display: contents; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconField {
  label = input('Icon');
  control = input.required<FormControl<string>>();
  messages = input<Record<string, string>>({ required: 'Select an icon.' });

  options = iconOptions;
}
