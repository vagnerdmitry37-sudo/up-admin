import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { SessionService } from '@core/session.service';
import { TranslocoPipe } from '@jsverse/transloco';
import { Card } from '@openng/optimus-ui/card';
import { Message } from '@openng/optimus-ui/message';
import { Password } from '@openng/optimus-ui/password';
import { AppButton } from '@shared/button/button';

@Component({
  selector: 'app-set-password-page',
  imports: [TranslocoPipe, ReactiveFormsModule, AppButton, Card, Message, Password],
  templateUrl: './set-password-page.html',
  styleUrl: '../login-page/login-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SetPasswordPage {
  userId = input<string>();
  token = input<string>();

  private sessionService = inject(SessionService);
  private router = inject(Router);

  form = inject(NonNullableFormBuilder).group({
    password: ['', [Validators.required, Validators.minLength(12), Validators.maxLength(128)]],
  });
  submitting = signal(false);
  failure = signal<string | null>(null);

  showsError = () => this.form.controls.password.touched && this.form.controls.password.invalid;

  async submit(): Promise<void> {
    const userId = this.userId();
    const token = this.token();
    if (!userId || !token) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.failure.set(null);
    try {
      const { password } = this.form.getRawValue();
      const failure = await this.sessionService.setPassword({ userId, token, password });
      this.failure.set(failure);
      if (failure) return;
      await this.router.navigateByUrl('/login', { replaceUrl: true });
    } finally {
      this.submitting.set(false);
    }
  }
}
