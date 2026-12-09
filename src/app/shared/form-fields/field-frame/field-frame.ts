import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { IftaLabel } from '@openng/optimus-ui/iftalabel';
import { InputGroup } from '@openng/optimus-ui/inputgroup';
import { InputGroupAddon } from '@openng/optimus-ui/inputgroupaddon';
import { FormField } from '../form-field';
import { Message } from '@openng/optimus-ui/message';

@Component({
  selector: 'app-field-frame',
  imports: [IftaLabel, InputGroup, InputGroupAddon, Message, NgTemplateOutlet],
  templateUrl: './field-frame.html',
  styleUrl: './field-frame.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FieldFrame {
  labelFor = input(true);
  prefix = input<string>();
  suffix = input<string>();

  field = inject(FormField);
}
