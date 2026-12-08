import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ActionService } from '@shared/actions/action.service';
import { registerNavigationAction } from '@shared/actions/navigation-action';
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
  readonly product = input<string>('');

  private readonly scheduleService = inject(ScheduleService);
  private readonly entityDrafts = inject(EntityDrafts);

  protected readonly schedule = this.scheduleService.schedule(this.product);

  constructor() {
    registerNavigationAction('plan', '/products/editor/plan', () =>
      this.product() ? { product: this.product() } : null,
    );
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
      this.product(),
      toUpdateScheduleRequest({ ...value, availability: value.availability }),
    );
    this.schedule.set(saved);
  }
}
