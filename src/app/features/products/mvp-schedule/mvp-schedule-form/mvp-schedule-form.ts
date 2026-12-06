import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import {
  FormArray,
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  Validators,
} from '@angular/forms';
import { MvpSchedule, MvpScheduleAvailability } from '@core/api/models';
import { ReferenceDataService } from '@core/reference-data.service';
import { EntityForm } from '@shared/entity/entity-form/entity-form';
import { DateTimeField } from '@shared/form-fields/date-time-field/date-time-field';
import { NumberField } from '@shared/form-fields/number-field/number-field';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { FormSection } from '@shared/form-section/form-section';
import { map, of, startWith, switchMap } from 'rxjs';
import { DatesGroup, datesGroup } from '../dates-schedule-form/dates-schedule';
import { DatesScheduleForm } from '../dates-schedule-form/dates-schedule-form';
import { EveryDayGroup, everyDayGroup } from '../every-day-schedule-form/every-day-schedule';
import { EveryDayScheduleForm } from '../every-day-schedule-form/every-day-schedule-form';
import { keepsOneEmptyEntryLast } from '../growing-list';
import {
  ExclusionFormValue,
  MvpScheduleFormValue,
  departureTimesInRange,
  emptyExclusion,
  runningDays,
  toMvpScheduleFormValue,
} from '../mvp-schedule-form-value';
import { WeekdaysGroup, weekdaysGroup } from '../weekdays-schedule-form/weekdays-schedule';
import { WeekdaysScheduleForm } from '../weekdays-schedule-form/weekdays-schedule-form';

type ExclusionGroup = FormGroup<{
  dates: FormControl<(Date | null)[] | null>;
  departureTime: FormControl<string | null>;
}>;

type ExclusionsArray = FormArray<ExclusionGroup>;

type MvpScheduleFormGroup = FormGroup<{
  availability: FormControl<MvpScheduleAvailability | null>;
  durationMinutes: FormControl<number | null>;
  everyDay: EveryDayGroup;
  weekdays: WeekdaysGroup;
  dates: DatesGroup;
  exclusions: ExclusionsArray;
}>;

const MIN_DURATION_MINUTES = 1;
const MAX_DURATION_MINUTES = 10080;

const checksOnlySelectedAvailability = (form: MvpScheduleFormGroup) => {
  const groups: Record<MvpScheduleAvailability, FormGroup> = {
    EveryDay: form.controls.everyDay,
    Weekdays: form.controls.weekdays,
    Dates: form.controls.dates,
  };
  const enableSelected = (availability: MvpScheduleAvailability | null) => {
    for (const [name, group] of Object.entries(groups)) {
      if (name === availability) {
        group.enable();
      } else {
        group.disable();
      }
    }
  };
  enableSelected(form.controls.availability.value);
  form.controls.availability.valueChanges.subscribe(enableSelected);
};

@Component({
  selector: 'app-mvp-schedule-form',
  imports: [
    DateTimeField,
    DatesScheduleForm,
    EntityForm,
    EveryDayScheduleForm,
    FormSection,
    NumberField,
    SelectField,
    WeekdaysScheduleForm,
  ],
  templateUrl: './mvp-schedule-form.html',
  styleUrl: './mvp-schedule-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MvpScheduleForm {
  readonly schedule = input<MvpSchedule | null>(null);

  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly referenceDataService = inject(ReferenceDataService);

  protected readonly availabilities = this.referenceDataService.mvpScheduleAvailabilities;
  protected readonly daysOfWeek = this.referenceDataService.daysOfWeek;
  protected readonly minDurationMinutes = MIN_DURATION_MINUTES;

  protected readonly formValue = computed(() => {
    const daysOfWeek = this.daysOfWeek();
    return daysOfWeek.length > 0
      ? toMvpScheduleFormValue(
          this.schedule(),
          daysOfWeek.map((day) => day.value),
        )
      : undefined;
  });
  protected readonly form = computed(() => {
    const value = this.formValue();
    return value ? this.scheduleForm(value) : undefined;
  });

  protected readonly availability = toSignal(
    toObservable(this.form).pipe(
      switchMap((form) =>
        form
          ? form.controls.availability.valueChanges.pipe(
              startWith(form.controls.availability.value),
            )
          : of(null),
      ),
    ),
    { initialValue: null },
  );

  private readonly currentValue = toSignal(
    toObservable(this.form).pipe(
      switchMap((form) =>
        form
          ? form.valueChanges.pipe(
              startWith(null),
              map((): MvpScheduleFormValue => form.getRawValue()),
            )
          : of(undefined),
      ),
    ),
  );
  protected readonly exclusionDays = computed(() => {
    const value = this.currentValue();
    return value ? runningDays(value) : undefined;
  });
  protected readonly exclusionTimeOptions = computed(() => {
    const value = this.currentValue();
    return (dates: (Date | null)[] | null, current: string | null) => {
      const times = value ? departureTimesInRange(value, dates) : [];
      const shown = current && !times.includes(current) ? [...times, current].sort() : times;
      return shown.map((time) => ({ label: time, value: time }));
    };
  });

  private scheduleForm(value: MvpScheduleFormValue): MvpScheduleFormGroup {
    const form = this.formBuilder.group({
      availability: this.formBuilder.control<MvpScheduleAvailability | null>(
        value.availability,
        Validators.required,
      ),
      durationMinutes: this.formBuilder.control<number | null>(value.durationMinutes, [
        Validators.min(MIN_DURATION_MINUTES),
        Validators.max(MAX_DURATION_MINUTES),
      ]),
      everyDay: everyDayGroup(this.formBuilder, value.everyDay),
      weekdays: weekdaysGroup(this.formBuilder, value.weekdays),
      dates: datesGroup(this.formBuilder, value.dates),
      exclusions: this.exclusionsArray(value.exclusions),
    });
    checksOnlySelectedAvailability(form);
    return form;
  }

  private exclusionGroup(exclusion: ExclusionFormValue): ExclusionGroup {
    const dates = this.formBuilder.control<(Date | null)[] | null>(exclusion.dates);
    const departureTime = this.formBuilder.control<string | null>({
      value: exclusion.departureTime,
      disabled: !exclusion.dates?.[0],
    });
    dates.valueChanges.subscribe((picked) => {
      if (picked?.[0]) {
        departureTime.enable({ emitEvent: false });
      } else {
        departureTime.disable({ emitEvent: false });
      }
    });
    return this.formBuilder.group({ dates, departureTime });
  }

  private exclusionsArray(exclusions: ExclusionFormValue[]): ExclusionsArray {
    const entries = this.formBuilder.array(
      exclusions.map((exclusion) => this.exclusionGroup(exclusion)),
    );
    keepsOneEmptyEntryLast({
      entries,
      isEmpty: (entry) => !entry.controls.dates.value?.[0],
      newEntry: () => this.exclusionGroup(emptyExclusion()),
    });
    return entries;
  }
}
