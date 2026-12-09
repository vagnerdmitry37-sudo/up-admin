import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { EntityEditPage } from '@shared/entity/entity-edit-page/entity-edit-page';
import { PlanStepForm } from '../plan-step-form/plan-step-form';
import { PlanStepsService } from '../plan-steps.service';

@Component({
  selector: 'app-plan-steps-edit-page',
  imports: [EntityEditPage, PlanStepForm],
  templateUrl: './plan-steps-edit-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanStepsEditPage {
  readonly id = input<string>();
  readonly copy = input<string>();
  readonly productId = input<string>('');

  private readonly planStepsService = inject(PlanStepsService);

  protected readonly stepsApi = computed(() => this.planStepsService.forProduct(this.productId()));
  protected readonly languages = this.planStepsService.languages();
}
