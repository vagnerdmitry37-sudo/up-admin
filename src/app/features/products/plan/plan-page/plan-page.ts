import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { EntityList } from '@shared/entity/entity-list/entity-list';
import { defaultLanguageCode } from '@shared/language-texts-section/language-options';
import { planColumns } from '../plan-columns';
import { PlanService } from '../plan.service';

@Component({
  selector: 'app-plan-page',
  imports: [EntityList],
  templateUrl: './plan-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanPage {
  readonly productId = input<string>('');

  private readonly planService = inject(PlanService);
  private readonly languages = this.planService.languages();

  protected readonly stepsApi = computed(() => this.planService.forProduct(this.productId()));
  protected readonly editorQueryParams = computed(() => ({ productId: this.productId() }));
  protected readonly columns = computed(() =>
    planColumns(defaultLanguageCode(this.languages.value()?.items ?? [])),
  );
}
