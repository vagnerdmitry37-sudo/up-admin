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
  readonly label = input.required<string>();
  readonly icon = input.required<string>();
  readonly iconMotion = input<IconMotion>('icon-swap');
  readonly disabled = input(false);
  readonly link = input<UrlTree | null>();

  readonly pressed = output<void>();
}
