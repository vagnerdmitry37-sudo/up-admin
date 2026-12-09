import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  template: `
    <h2 class="empty-heading">{{ heading() }}</h2>
    <p class="empty-message">{{ message() }}</p>
  `,
  styleUrl: './empty-state.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyState {
  heading = input.required<string>();
  message = input.required<string>();
}
