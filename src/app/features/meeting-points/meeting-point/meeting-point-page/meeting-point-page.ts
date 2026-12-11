import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { NonNullableFormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ContentLanguagesState } from '@core/content-languages-state.service';
import { ActionService } from '@shared/actions/action.service';
import { formDraft } from '@shared/form-draft/form-draft';
import { MeetingPointForm } from '../meeting-point-form/meeting-point-form';
import { meetingPointFormGroup, toMeetingPointFormValue } from '../meeting-point-form-value';
import { MeetingPointService } from '../meeting-point.service';

@Component({
  selector: 'app-meeting-point-page',
  imports: [MeetingPointForm],
  templateUrl: './meeting-point-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MeetingPointPage {
  id = input<string>();

  private meetingPointService = inject(MeetingPointService);
  private formBuilder = inject(NonNullableFormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  meetingPoint = this.meetingPointService.meetingPoint(this.id);
  private languages = inject(ContentLanguagesState).languages;
  loaded = computed(() => !this.id() || this.meetingPoint.hasValue());

  form = computed(() => {
    const languages = this.languages();
    return languages ? meetingPointFormGroup(this.formBuilder, languages) : undefined;
  });
  private draft = formDraft(this.form);

  constructor() {
    effect(() => {
      const form = this.form();
      if (!form || !this.meetingPoint.hasValue()) return;
      const meetingPoint = this.meetingPoint.value();
      untracked(() => this.draft.reset(toMeetingPointFormValue(meetingPoint)));
    });

    inject(ActionService).register(() => ({
      save: { run: this.save, visible: this.draft.canSave },
    }));
  }

  private save = async () => {
    const form = this.form();
    if (!form?.valid) return;
    const value = form.getRawValue();
    const id = this.meetingPoint.value()?.id;
    const saved = id
      ? await this.meetingPointService.update({ ...value, id })
      : await this.meetingPointService.create(value);
    if (!saved) return;
    this.meetingPoint.set(saved);
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { id: saved.id },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  };
}
