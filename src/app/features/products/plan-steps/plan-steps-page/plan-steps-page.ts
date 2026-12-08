import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { registerNavigationAction } from '@shared/actions/navigation-action';
import { EntityPage } from '@shared/entity/entity-page/entity-page';
import { defaultLanguageCode } from '@shared/language-texts-section/language-options';
import { planStepColumns } from '../plan-step-columns';
import { PlanStepsService } from '../plan-steps.service';

@Component({
  selector: 'app-plan-steps-page',
  imports: [EntityPage],
  templateUrl: './plan-steps-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanStepsPage {
  readonly product = input<string>('');

  private readonly planStepsService = inject(PlanStepsService);
  private readonly languages = this.planStepsService.languages();

  protected readonly stepsApi = computed(() => this.planStepsService.forProduct(this.product()));
  protected readonly editorQueryParams = computed(() => ({ product: this.product() }));
  protected readonly columns = computed(() =>
    planStepColumns(defaultLanguageCode(this.languages.value()?.items ?? [])),
  );

  constructor() {
    registerNavigationAction('schedule', '/products/editor/schedule', () =>
      this.product() ? { product: this.product() } : null,
    );
  }
}
