import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { NonNullableFormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AppMessageService } from '@core/app-message.service';
import { OpenngIcons } from '@openng/optimus-ui/api';
import { Badge } from '@openng/optimus-ui/badge';
import { ActionService } from '@shared/actions/action.service';
import { AppButton } from '@shared/button/button';
import { formDraft } from '@shared/form-draft/form-draft';
import { UsersService } from '../users.service';
import { FormLayout } from '@shared/form-layout/form-layout';
import { UserForm } from '@shared/user-form/user-form';
import { toUserFormValue, userFormGroup } from '@shared/user-form/user-form-value';

@Component({
  selector: 'app-user-page',
  imports: [AppButton, Badge, FormLayout, UserForm],
  templateUrl: './user-page.html',
  styleUrl: './user-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserPage {
  id = input<string>();

  private usersService = inject(UsersService);
  private appMessageService = inject(AppMessageService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  user = this.usersService.user(this.id);
  loaded = computed(() => !this.id() || this.user.hasValue());

  photoUrl = computed(() => (this.user.hasValue() ? this.user.value().photoUrl : null));

  form = userFormGroup(inject(NonNullableFormBuilder));
  private draft = formDraft(() => this.form);

  invitationIcon = OpenngIcons.ENVELOPE;
  passwordIcon = OpenngIcons.KEY;
  sending = signal(false);
  canSend = computed(() => !this.draft.hasChanges() && !this.sending());

  constructor() {
    effect(() => {
      if (!this.user.hasValue()) return;
      const user = this.user.value();
      untracked(() => this.draft.reset(toUserFormValue(user)));
    });

    inject(ActionService).register(() => ({
      save: { run: this.save, visible: this.draft.canSave },
    }));
  }

  private save = async () => {
    if (!this.form.valid) return;
    const { photo, ...value } = this.form.getRawValue();
    const id = this.id();
    let saved = id
      ? await this.usersService.update(id, value)
      : await this.usersService.create(value);
    try {
      if (photo) saved = await this.usersService.updatePhoto(saved.id, photo);
    } finally {
      this.user.set(saved);
      await this.router.navigate([], {
        relativeTo: this.route,
        queryParams: { id: saved.id },
        queryParamsHandling: 'merge',
        replaceUrl: true,
      });
    }
  };

  async sendPasswordEmail(): Promise<void> {
    const user = this.user.value();
    if (!user || !this.canSend()) return;
    this.sending.set(true);
    try {
      await this.usersService.sendPasswordEmail(user.id);
      this.appMessageService.success('Email sent', `The link was emailed to ${user.email}.`);
    } finally {
      this.sending.set(false);
    }
  }
}
