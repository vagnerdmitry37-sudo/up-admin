import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { Row } from '@shared/row/row';
import { UserPhoto } from '@shared/user-photo/user-photo';
import { UserFormGroup } from './user-form-value';

@Component({
  selector: 'app-user-form',
  imports: [TranslocoPipe, Row, TextField, UserPhoto],
  templateUrl: './user-form.html',
  styleUrl: './user-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserForm {
  photoUrl = input<string | null>();
  form = input.required<UserFormGroup>();
}
