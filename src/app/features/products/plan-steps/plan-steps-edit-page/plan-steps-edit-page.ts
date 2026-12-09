import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { PlanStep } from '@core/api/models';
import { ActionService } from '@shared/actions/action.service';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';
import { PlanStepForm } from '../plan-step-form/plan-step-form';
import { PlanStepFormValue } from '../plan-step-form-value';
import { PlanStepsService } from '../plan-steps.service';

interface LoadedStep {
  step?: PlanStep;
}

@Component({
  selector: 'app-plan-steps-edit-page',
  imports: [PlanStepForm],
  providers: [EntityDrafts],
  templateUrl: './plan-steps-edit-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanStepsEditPage implements OnInit {
  id = input('');
  stepId = input<string>();

  private planStepsService = inject(PlanStepsService);
  private entityDrafts = inject(EntityDrafts);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);

  languages = this.planStepsService.languages();
  loaded = signal<LoadedStep | undefined>(undefined);

  constructor() {
    inject(ActionService).register(() => ({
      save: { run: this.save, visible: this.entityDrafts.canSave },
    }));
  }

  ngOnInit() {
    const stepId = this.stepId();
    if (stepId) {
      this.load(stepId);
    } else {
      this.loaded.set({});
    }
  }

  private load = (stepId: string) =>
    this.planStepsService
      .get(this.id(), stepId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((step) => {
        if (step) {
          this.loaded.set({ step });
        }
      });

  private save = async () => {
    const value = this.entityDrafts.value() as PlanStepFormValue | undefined;
    if (!value) {
      return;
    }
    const stepId = this.loaded()?.step?.id;
    const saved = stepId
      ? await this.planStepsService.update(this.id(), { ...value, id: stepId })
      : await this.planStepsService.create(this.id(), value);
    if (!saved) {
      return;
    }
    this.loaded.set({ step: saved });
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { stepId: saved.id },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  };
}
