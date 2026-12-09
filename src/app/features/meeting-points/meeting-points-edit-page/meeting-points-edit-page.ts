import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { EntityEditPage } from '@shared/entity/entity-edit-page/entity-edit-page';
import { MeetingPointForm } from '../meeting-point-form/meeting-point-form';
import { MeetingPointsService } from '../meeting-points.service';

@Component({
  selector: 'app-meeting-points-edit-page',
  imports: [EntityEditPage, MeetingPointForm],
  templateUrl: './meeting-points-edit-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MeetingPointsEditPage {
  id = input<string>();
  copy = input<string>();

  meetingPointsService = inject(MeetingPointsService);
  languages = this.meetingPointsService.languages();
}
