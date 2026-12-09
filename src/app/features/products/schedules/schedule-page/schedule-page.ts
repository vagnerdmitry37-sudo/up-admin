import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ActionService } from '@shared/actions/action.service';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';
import { ScheduleForm } from '../schedule-form/schedule-form';
import { ScheduleFormValue, toUpdateScheduleRequest } from '../schedule-form-value';
import { SchedulesService } from '../schedules.service';

@Component({
  selector: 'app-schedule-page',
  imports: [ScheduleForm],
  providers: [EntityDrafts],
  templateUrl: './schedule-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SchedulePage {
  id = input('');

  private schedulesService = inject(SchedulesService);
  private entityDrafts = inject(EntityDrafts);

  schedule = this.schedulesService.schedule(this.id);

  constructor() {
    inject(ActionService).register(() => ({
      save: {
        run: () => this.save(),
        visible: this.entityDrafts.canSave,
      },
    }));
  }

  private async save(): Promise<void> {
    const value = this.entityDrafts.value() as ScheduleFormValue | undefined;
    if (!value?.availability) {
      return;
    }
    const saved = await this.schedulesService.save(
      this.id(),
      toUpdateScheduleRequest({ ...value, availability: value.availability }),
    );
    this.schedule.set(saved);
  }
}
