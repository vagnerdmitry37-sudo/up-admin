import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { MvpScheduleAvailability } from '@core/api/models';
import { ReferenceDataService } from '@core/reference-data.service';
import { EntityForm } from '@shared/entity/entity-form/entity-form';
import { SelectField } from '@shared/form-fields/select-field/select-field';

@Component({
  selector: 'app-mvp-schedule-2-form',
  imports: [EntityForm, SelectField],
  templateUrl: './mvp-schedule-2-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MvpSchedule2Form {
  private readonly formBuilder = inject(NonNullableFormBuilder);

  protected readonly availabilities = inject(ReferenceDataService).mvpScheduleAvailabilities;

  protected readonly form = this.formBuilder.group({
    availability: this.formBuilder.control<MvpScheduleAvailability | null>(
      null,
      Validators.required,
    ),
  });
}
