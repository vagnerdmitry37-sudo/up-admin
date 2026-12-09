import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { PlanStep } from '@core/api/models';
import { ActionService } from '@shared/actions/action.service';
import { DataTable, TableRowMove } from '@shared/data-table/data-table';
import { lazyRows } from '@shared/data-table/lazy-rows';
import { EmptyState } from '@shared/empty-state/empty-state';
import { defaultLanguageCode } from '@shared/language-texts-section/language-options';
import { planStepColumns } from '../plan-step-columns';
import { PlanStepsService } from '../plan-steps.service';

@Component({
  selector: 'app-plan-steps-page',
  imports: [DataTable, EmptyState],
  templateUrl: './plan-steps-page.html',
  styleUrl: './plan-steps-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanStepsPage {
  id = input('');

  private planStepsService = inject(PlanStepsService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private languages = this.planStepsService.languages();

  columns = computed(() =>
    planStepColumns(defaultLanguageCode(this.languages.value()?.items ?? [])),
  );

  selection = signal<PlanStep | undefined>(undefined);
  rows = lazyRows<PlanStep>(() => {
    const productId = this.id();
    return (first, rows) => this.planStepsService.list(productId, first, rows);
  });
  loading = this.rows.isLoading;

  private selectedId = computed(() => this.selection()?.id);
  private hasSelection = computed(() => Boolean(this.selectedId()));

  constructor() {
    inject(ActionService).register(() => ({
      create: { link: this.createOrCopyLink },
      edit: { link: this.editLink, visible: this.hasSelection },
      delete: {
        run: this.deleteSelected,
        visible: this.hasSelection,
      },
    }));
  }

  move = ({ row, target }: TableRowMove<PlanStep>) =>
    this.planStepsService.move(this.id(), row.id, target.id).catch(() => this.rows.reload());

  private editorLink = (queryParams: Params) =>
    this.router.createUrlTree(['editor'], {
      relativeTo: this.route,
      queryParams: { id: this.id(), ...queryParams },
    });

  private createOrCopyLink = () => {
    const stepId = this.selectedId();
    return this.editorLink(stepId ? { copy: stepId } : {});
  };

  private editLink = () => {
    const stepId = this.selectedId();
    return stepId ? this.editorLink({ stepId }) : null;
  };

  private deleteSelected = async () => {
    const stepId = this.selectedId();
    if (!stepId) {
      return;
    }
    await this.planStepsService.delete(this.id(), stepId);
    this.selection.set(undefined);
    this.rows.reload();
  };
}
