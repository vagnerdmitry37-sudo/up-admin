import { ChangeDetectionStrategy, Component, booleanAttribute, input } from '@angular/core';
import { Panel } from '@openng/optimus-ui/panel';

@Component({
  selector: 'app-form-section',
  imports: [Panel],
  template: `
    <p-panel>
      <ng-template #header>
        <h3 class="heading">{{ heading() }}</h3>
      </ng-template>
      <div class="content">
        <ng-content />
      </div>
    </p-panel>
  `,
  styleUrl: './form-section.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.fit-content]': 'fitContent()' },
})
export class FormSection {
  heading = input.required<string>();
  fitContent = input(false, { transform: booleanAttribute });
}
