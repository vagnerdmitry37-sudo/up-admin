import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { EntityList } from '@shared/entity/entity-list/entity-list';
import { defaultLanguageCode } from '@shared/language-texts-section/language-options';
import { planStepColumns } from '../plan-step-columns';
import { PlanStepsService } from '../plan-steps.service';

@Component({
  selector: 'app-plan-steps-page',
  imports: [EntityList],
  templateUrl: './plan-steps-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanStepsPage {
  readonly productId = input<string>('');

  private readonly planStepsService = inject(PlanStepsService);
  private readonly languages = this.planStepsService.languages();

  protected readonly stepsApi = computed(() => this.planStepsService.forProduct(this.productId()));
  protected readonly editorQueryParams = computed(() => ({ productId: this.productId() }));
  protected readonly columns = computed(() =>
    planStepColumns(defaultLanguageCode(this.languages.value()?.items ?? [])),
  );
}
