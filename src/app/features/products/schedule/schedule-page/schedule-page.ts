import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ActionService } from '@shared/actions/action.service';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';
import { ScheduleForm } from '../schedule-form/schedule-form';
import { ScheduleFormValue, toUpdateScheduleRequest } from '../schedule-form-value';
import { ScheduleService } from '../schedule.service';

@Component({
  selector: 'app-schedule-page',
  imports: [ScheduleForm],
  providers: [EntityDrafts],
  templateUrl: './schedule-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SchedulePage {
  readonly productId = input<string>('');

  private readonly scheduleService = inject(ScheduleService);
  private readonly entityDrafts = inject(EntityDrafts);

  protected readonly schedule = this.scheduleService.schedule(this.productId);

  constructor() {
    inject(ActionService).register(() => ({
      save: {
        run: () => this.save(),
        request: { entity: 'schedule', operation: 'save' },
        visible: this.entityDrafts.canSave,
      },
    }));
  }

  private async save(): Promise<void> {
    const value = this.entityDrafts.value() as ScheduleFormValue | undefined;
    if (!value?.availability) {
      return;
    }
    const saved = await this.scheduleService.save(
      this.productId(),
      toUpdateScheduleRequest({ ...value, availability: value.availability }),
    );
    this.schedule.set(saved);
  }
}
