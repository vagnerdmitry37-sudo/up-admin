import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { NonNullableFormBuilder } from '@angular/forms';
import { ActionService } from '@shared/actions/action.service';
import { formDraft } from '@shared/form-draft/form-draft';
import { ScheduleForm } from '../schedule-form/schedule-form';
import {
  ScheduleFormValue,
  scheduleFormGroup,
  toScheduleFormValue,
  toUpdateScheduleRequest,
} from '../schedule-form-value';
import { SchedulesService } from '../schedules.service';

@Component({
  selector: 'app-schedule-page',
  imports: [ScheduleForm],
  templateUrl: './schedule-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SchedulePage {
  id = input('');

  private schedulesService = inject(SchedulesService);

  schedule = this.schedulesService.schedule(this.id);

  form = scheduleFormGroup(inject(NonNullableFormBuilder));
  private draft = formDraft(() => this.form);

  constructor() {
    effect(() => {
      if (this.schedule.hasValue()) {
        const schedule = this.schedule.value();
        untracked(() => this.draft.reset(toScheduleFormValue(schedule)));
      }
    });

    inject(ActionService).register(() => ({
      save: {
        run: this.save,
        visible: this.draft.canSave,
      },
    }));
  }

  private save = async () => {
    const value = this.form.getRawValue() as ScheduleFormValue;
    if (!this.form.valid || !value.availability) {
      return;
    }
    const saved = await this.schedulesService.save(
      this.id(),
      toUpdateScheduleRequest({ ...value, availability: value.availability }),
    );
    this.schedule.set(saved);
  };
}
