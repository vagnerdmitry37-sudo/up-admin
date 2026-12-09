import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';
import { Button as OptimusButton } from '@openng/optimus-ui/button';

@Component({
  selector: 'app-button',
  imports: [OptimusButton],
  templateUrl: './button.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppButton {
  label = input.required<string>();
  icon = input<string>();
  type = input<'button' | 'submit'>('button');
  disabled = input(false, { transform: booleanAttribute });
  loading = input(false, { transform: booleanAttribute });
  fluid = input(false, { transform: booleanAttribute });
}
