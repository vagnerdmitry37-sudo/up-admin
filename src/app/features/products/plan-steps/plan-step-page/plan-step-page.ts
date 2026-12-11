import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PlanStep } from '@core/api/models';
import { ContentLanguagesState } from '@core/content-languages-state.service';
import { ActionService } from '@shared/actions/action.service';
import { formDraft } from '@shared/form-draft/form-draft';
import { PlanStepForm } from '../plan-step-form/plan-step-form';
import { planStepFormGroup, toPlanStepFormValue } from '../plan-step-form-value';
import { PlanStepsService } from '../plan-steps.service';

interface LoadedStep {
  step?: PlanStep;
}

@Component({
  selector: 'app-plan-step-page',
  imports: [PlanStepForm],
  templateUrl: './plan-step-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanStepPage implements OnInit {
  id = input('');
  stepId = input<string>();

  private planStepsService = inject(PlanStepsService);
  private formBuilder = inject(NonNullableFormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);

  private languages = inject(ContentLanguagesState).languages;
  loaded = signal<LoadedStep | undefined>(undefined);

  form = computed(() => {
    const languages = this.languages();
    return languages ? planStepFormGroup(this.formBuilder, languages) : undefined;
  });
  private draft = formDraft(this.form);

  constructor() {
    effect(() => {
      const form = this.form();
      const step = this.loaded()?.step;
      if (form && step) {
        untracked(() => this.draft.reset(toPlanStepFormValue(step)));
      }
    });

    inject(ActionService).register(() => ({
      save: { run: this.save, visible: this.draft.canSave },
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
    const form = this.form();
    if (!form?.valid) return;
    const value = form.getRawValue();
    const stepId = this.loaded()?.step?.id;
    const saved = stepId
      ? await this.planStepsService.update(this.id(), { ...value, id: stepId })
      : await this.planStepsService.create(this.id(), value);
    if (!saved) return;
    this.loaded.set({ step: saved });
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { stepId: saved.id },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  };
}
