import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive, UrlTree } from '@angular/router';
import { ButtonDirective, ButtonIcon } from '@openng/optimus-ui/button';
import { Ripple } from '@openng/optimus-ui/ripple';
import { AppMotion } from '@shared/motion/motion';

@Component({
  selector: 'app-action-button',
  imports: [ButtonDirective, ButtonIcon, Ripple, RouterLink, RouterLinkActive, AppMotion],
  templateUrl: './action-button.html',
  styleUrl: './action-button.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActionButton {
  label = input.required<string>();
  icon = input.required<string>();
  disabled = input(false);
  link = input<UrlTree | null>();
  showActive = input(false);

  activeOptions = {
    paths: 'subset',
    queryParams: 'subset',
    matrixParams: 'ignored',
    fragment: 'ignored',
  } as const;

  pressed = output<void>();
}
