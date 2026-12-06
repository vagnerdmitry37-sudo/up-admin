import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { EntityDrafts } from '@shared/entity/entity-drafts/entity-drafts';
import { MvpScheduleForm } from '../mvp-schedule-form/mvp-schedule-form';
import { MvpScheduleFormValue } from '../mvp-schedule-form-value';
import { MvpScheduleService } from '../mvp-schedule.service';
import { registerMvpSchedulePageActions } from './mvp-schedule-page-actions';

@Component({
  selector: 'app-mvp-schedule-page',
  imports: [MvpScheduleForm],
  providers: [EntityDrafts],
  templateUrl: './mvp-schedule-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MvpSchedulePage {
  readonly product = input<string>('');

  private readonly mvpScheduleService = inject(MvpScheduleService);
  private readonly entityDrafts = inject(EntityDrafts);

  protected readonly schedule = this.mvpScheduleService.schedule(this.product);

  constructor() {
    registerMvpSchedulePageActions({ saveSchedule: () => this.save() });
  }

  private async save(): Promise<void> {
    const value = this.entityDrafts.value() as MvpScheduleFormValue | undefined;
    if (!value?.availability) {
      return;
    }
    const saved = await this.mvpScheduleService.update(this.product(), {
      ...value,
      availability: value.availability,
    });
    this.schedule.set(saved);
  }
}
