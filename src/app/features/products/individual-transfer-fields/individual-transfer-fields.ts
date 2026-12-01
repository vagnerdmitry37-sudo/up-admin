import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { TextField } from '@shared/form-fields/text-field/text-field';

export type IndividualTransferGroup = FormGroup<{
  from: FormControl<string>;
  to: FormControl<string>;
}>;

@Component({
  selector: 'app-individual-transfer-fields',
  imports: [TextField],
  templateUrl: './individual-transfer-fields.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IndividualTransferFields {
  readonly group = input.required<IndividualTransferGroup>();
}
