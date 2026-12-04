import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MeetingPoint } from '@core/api/models';
import { TableColumn } from '@shared/data-table/data-table';
import { EntityPage } from '@shared/entity/entity-page/entity-page';
import { MeetingPointsService } from '../meeting-points.service';

@Component({
  selector: 'app-meeting-points-page',
  imports: [EntityPage],
  templateUrl: './meeting-points-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MeetingPointsPage {
  protected readonly meetingPointsService = inject(MeetingPointsService);

  protected readonly columns: TableColumn<MeetingPoint>[] = [
    { header: 'Image', image: (meetingPoint) => meetingPoint.thumbnailUrl },
    { header: 'Name', value: (meetingPoint) => meetingPoint.name },
    { header: 'Map link', value: (meetingPoint) => meetingPoint.mapUrl },
  ];
}
