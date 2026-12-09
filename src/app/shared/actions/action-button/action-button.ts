import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink, UrlTree } from '@angular/router';
import { ButtonDirective, ButtonIcon } from '@openng/optimus-ui/button';
import { Ripple } from '@openng/optimus-ui/ripple';
import { AppMotion, IconMotion } from '@shared/motion/motion';

@Component({
  selector: 'app-action-button',
  imports: [ButtonDirective, ButtonIcon, Ripple, RouterLink, AppMotion],
  templateUrl: './action-button.html',
  styleUrl: './action-button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActionButton {
  label = input.required<string>();
  icon = input.required<string>();
  iconMotion = input<IconMotion>('icon-swap');
  disabled = input(false);
  link = input<UrlTree | null>();

  pressed = output<void>();
}
