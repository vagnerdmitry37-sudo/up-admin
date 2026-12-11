import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NonNullableFormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { ActionService } from '@shared/actions/action.service';
import { formDraft } from '@shared/form-draft/form-draft';
import { InvitationLinkService } from '../invitation-link.service';
import { UsersService } from '../users.service';
import { UserForm } from '../user-form/user-form';
import { userFormGroup } from '../user-form-value';

@Component({
  selector: 'app-user-page',
  imports: [UserForm],
  template: '<app-user-form [form]="form" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserPage {
  private usersService = inject(UsersService);
  private invitationLinkService = inject(InvitationLinkService);
  private router = inject(Router);

  form = userFormGroup(inject(NonNullableFormBuilder));
  private draft = formDraft(() => this.form);

  constructor() {
    inject(ActionService).register(() => ({
      save: { run: this.save, visible: this.draft.canSave },
    }));
  }

  private save = async () => {
    if (!this.form.valid) return;
    const user = await this.usersService.create(this.form.getRawValue());
    await this.router.navigate(['/users']);
    await this.invitationLinkService.copy(user.id);
  };
}
