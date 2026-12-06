import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ActionService } from '@shared/actions/action.service';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';
import { MvpSchedule2Form } from '../mvp-schedule-2-form/mvp-schedule-2-form';
import { MvpSchedule2FormValue, toUpdateMvpScheduleRequest } from '../mvp-schedule-2-form-value';
import { MvpSchedule2Service } from '../mvp-schedule-2.service';

@Component({
  selector: 'app-mvp-schedule-2-page',
  imports: [MvpSchedule2Form],
  providers: [EntityDrafts],
  templateUrl: './mvp-schedule-2-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MvpSchedule2Page {
  readonly product = input<string>('');

  private readonly mvpSchedule2Service = inject(MvpSchedule2Service);
  private readonly entityDrafts = inject(EntityDrafts);

  protected readonly schedule = this.mvpSchedule2Service.schedule(this.product);

  constructor() {
    inject(ActionService).register(() => ({
      save: {
        run: () => this.save(),
        request: { entity: 'mvp-schedule', operation: 'save' },
        visible: this.entityDrafts.canSave,
      },
    }));
  }

  private async save(): Promise<void> {
    const value = this.entityDrafts.value() as MvpSchedule2FormValue | undefined;
    if (!value?.availability) {
      return;
    }
    const saved = await this.mvpSchedule2Service.save(
      this.product(),
      toUpdateMvpScheduleRequest(value.availability, value),
    );
    this.schedule.set(saved);
  }
}
