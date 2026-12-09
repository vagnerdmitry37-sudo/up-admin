import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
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
  copyOf?: PlanStep;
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
  copy = input<string>();

  private planStepsService = inject(PlanStepsService);
  private entityDrafts = inject(EntityDrafts);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);
  private stepsApi = computed(() => this.planStepsService.forProduct(this.id()));

  languages = this.planStepsService.languages();
  loaded = signal<LoadedStep | undefined>(undefined);

  constructor() {
    inject(ActionService).register(() => ({
      save: { run: this.save, visible: this.entityDrafts.canSave },
    }));
  }

  ngOnInit() {
    const stepId = this.stepId();
    const copy = this.copy();
    if (stepId) {
      this.load(stepId, (step) => ({ step }));
    } else if (copy) {
      this.load(copy, (copyOf) => ({ copyOf }));
    } else {
      this.loaded.set({});
    }
  }

  private load = (stepId: string, loadedOf: (step: PlanStep) => LoadedStep) =>
    this.stepsApi()
      .get([stepId])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([step]) => {
        if (step) {
          this.loaded.set(loadedOf(step));
        }
      });

  private save = async () => {
    const value = this.entityDrafts.value() as PlanStepFormValue | undefined;
    if (!value) {
      return;
    }
    const stepId = this.loaded()?.step?.id;
    const [saved] = stepId
      ? await this.stepsApi().update([{ ...value, id: stepId }])
      : await this.stepsApi().create([value]);
    if (!saved) {
      return;
    }
    this.loaded.set({ step: saved });
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { stepId: saved.id, copy: null },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  };
}
