import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { DomSanitizer } from '@angular/platform-browser';
import { MeetingPointDetails } from '@core/api/models';
import { TranslocoPipe } from '@jsverse/transloco';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { TextareaField } from '@shared/form-fields/textarea-field/textarea-field';
import { FormLayout } from '@shared/form-layout/form-layout';
import { FormSection } from '@shared/form-section/form-section';
import { ImageUpload } from '@shared/image-upload/image-upload';
import { LanguageTexts } from '@shared/language-texts-section/language-texts';
import { LanguageTextsSection } from '@shared/language-texts-section/language-texts-section';
import { startWith, switchMap } from 'rxjs';
import { MeetingPointFormGroup } from '../meeting-point-form-value';
import { MeetingPointService } from '../meeting-point.service';

@Component({
  selector: 'app-meeting-point-form',
  imports: [
    TranslocoPipe,
    FormLayout,
    FormSection,
    ImageUpload,
    LanguageTexts,
    LanguageTextsSection,
    TextField,
    TextareaField,
  ],
  templateUrl: './meeting-point-form.html',
  styleUrl: './meeting-point-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MeetingPointForm {
  form = input.required<MeetingPointFormGroup>();
  meetingPoint = input<MeetingPointDetails>();

  private sanitizer = inject(DomSanitizer);

  imageWriter = inject(MeetingPointService).imageWriter;

  mapUrl = toSignal(
    toObservable(this.form).pipe(
      switchMap(({ controls: { mapUrl } }) => mapUrl.valueChanges.pipe(startWith(mapUrl.value))),
    ),
    { initialValue: '' },
  );

  mapPreviewUrl = computed(() => this.sanitizer.bypassSecurityTrustResourceUrl(this.mapUrl()));
}
