import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { EntityEditPage } from '@shared/entity/entity-edit-page/entity-edit-page';
import { PlanForm } from '../plan-form/plan-form';
import { PlanService } from '../plan.service';

@Component({
  selector: 'app-plan-edit-page',
  imports: [EntityEditPage, PlanForm],
  templateUrl: './plan-edit-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanEditPage {
  readonly id = input<string>();
  readonly copy = input<string>();
  readonly productId = input<string>('');

  private readonly planService = inject(PlanService);

  protected readonly stepsApi = computed(() => this.planService.forProduct(this.productId()));
  protected readonly languages = this.planService.languages();
}
