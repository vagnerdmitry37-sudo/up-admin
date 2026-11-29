import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ButtonDirective, ButtonIcon } from '@openng/optimus-ui/button';
import { Ripple } from '@openng/optimus-ui/ripple';
import { AppMotion, IconMotion } from '@shared/motion/motion';

@Component({
  selector: 'app-action-button',
  imports: [ButtonDirective, ButtonIcon, Ripple, AppMotion],
  templateUrl: './action-button.html',
  styleUrl: './action-button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActionButton {
  readonly label = input.required<string>();
  readonly icon = input.required<string>();
  readonly iconMotion = input<IconMotion>('icon-swap');
  readonly disabled = input(false);

  readonly pressed = output<void>();
}
