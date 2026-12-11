import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  untracked,
} from '@angular/core';
import { FormControl, NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { UserStatus } from '@core/api/models';
import { AppMessageService } from '@core/app-message.service';
import { translateText } from '@core/interface-language/translate';
import { ReferenceDataService } from '@core/reference-data.service';
import { TranslocoPipe } from '@jsverse/transloco';
import { OpenngIcons } from '@openng/optimus-ui/api';
import { Badge } from '@openng/optimus-ui/badge';
import { SelectButton } from '@openng/optimus-ui/selectbutton';
import { ActionService } from '@shared/actions/action.service';
import { AppButton } from '@shared/button/button';
import { formDraft } from '@shared/form-draft/form-draft';
import { userStatusSeverity } from '../user-statuses';
import { UsersService } from '../users.service';
import { FormLayout } from '@shared/form-layout/form-layout';
import { UserForm } from '@shared/user-form/user-form';
import { toUserFormValue, userFormGroup } from '@shared/user-form/user-form-value';

@Component({
  selector: 'app-user-page',
  imports: [
    TranslocoPipe,
    AppButton,
    Badge,
    FormLayout,
    ReactiveFormsModule,
    SelectButton,
    UserForm,
  ],
  templateUrl: './user-page.html',
  styleUrl: './user-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserPage {
  id = input<string>();

  private usersService = inject(UsersService);
  private referenceDataService = inject(ReferenceDataService);
  private appMessageService = inject(AppMessageService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  user = this.usersService.user(this.id);
  loaded = computed(() => !this.id() || this.user.hasValue());

  private status = linkedSignal(() =>
    this.user.hasValue() ? this.user.value().status : undefined,
  );
  isPending = computed(() => this.status() === 'Pending');
  private isInactive = computed(() => this.status() === 'Inactive');
  photoUrl = computed(() => (this.user.hasValue() ? this.user.value().photoUrl : null));

  statusControl = new FormControl<UserStatus | null>(null);

  form = userFormGroup(inject(NonNullableFormBuilder));
  private draft = formDraft(() => this.form);

  invitationIcon = OpenngIcons.ENVELOPE;
  passwordIcon = OpenngIcons.KEY;
  sending = signal(false);
  canSend = computed(() => !this.isInactive() && !this.draft.hasChanges() && !this.sending());

  statuses = computed(() => {
    const switchedOn: UserStatus = this.isPending() ? 'Pending' : 'Active';
    return this.referenceDataService
      .userStatuses()
      .filter(({ value }) => value === switchedOn || value === 'Inactive')
      .map((option) => ({ ...option, severity: userStatusSeverity[option.value] }));
  });

  constructor() {
    effect(() => {
      if (!this.user.hasValue()) return;
      const user = this.user.value();
      untracked(() => this.draft.reset(toUserFormValue(user)));
    });

    effect(() => {
      const status = this.status();
      untracked(() => this.showSavedStatus(status));
    });

    this.statusControl.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((status) => this.saveStatus(status));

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

  private showSavedStatus = (status: UserStatus | undefined) =>
    this.statusControl.reset(status ?? null, { emitEvent: false });

  private async saveStatus(status: UserStatus | null): Promise<void> {
    const id = this.id();
    if (!id || !status || status === this.status()) return;
    try {
      const saved = await this.usersService.updateStatus(id, status !== 'Inactive');
      if (this.id() === id) this.status.set(saved.status);
    } finally {
      this.showSavedStatus(this.status());
    }
  }

  async sendPasswordEmail(): Promise<void> {
    const user = this.user.value();
    if (!user || !this.canSend()) return;
    this.sending.set(true);
    try {
      await this.usersService.sendPasswordEmail(user.id);
      this.appMessageService.success(
        'messages.emailSent',
        translateText('messages.linkEmailed', { email: user.email ?? '' }),
      );
    } finally {
      this.sending.set(false);
    }
  }
}
