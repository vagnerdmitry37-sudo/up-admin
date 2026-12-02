import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { DomSanitizer } from '@angular/platform-browser';
import {
  FormControl,
  FormGroup,
  FormRecord,
  NonNullableFormBuilder,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Language, MeetingPointDetails } from '@core/api/models';
import { EmptyState } from '@shared/empty-state/empty-state';
import { EntityForm } from '@shared/entity/entity-form/entity-form';
import { SelectField } from '@shared/form-fields/select-field/select-field';
import { TextField } from '@shared/form-fields/text-field/text-field';
import { TextareaField } from '@shared/form-fields/textarea-field/textarea-field';
import { FormSection } from '@shared/form-section/form-section';
import { GalleryImage } from '@shared/image-upload/image-gallery';
import { ImageUpload } from '@shared/image-upload/image-upload';
import { EMPTY, startWith, switchMap } from 'rxjs';
import { MeetingPointFormValue, toMeetingPointFormValue } from '../meeting-point-form-value';
import { MeetingPointsService } from '../meeting-points.service';

type LanguageTextsGroup = FormGroup<{
  name: FormControl<string>;
  description: FormControl<string>;
}>;

const NAME_MAX_LENGTH = 200;
const DESCRIPTION_MAX_LENGTH = 2000;
const MAP_URL_MAX_LENGTH = 2000;
const WEB_ADDRESS = /^https?:\/\/\S+$/;

const requiresNameInUsedLanguages =
  (defaultLanguageCode: string | undefined): ValidatorFn =>
  (control) => {
    const texts = control as FormRecord<LanguageTextsGroup>;
    for (const [languageCode, languageTexts] of Object.entries(texts.controls)) {
      const { name, description } = languageTexts.controls;
      const used = languageCode === defaultLanguageCode || Boolean(description.value);
      const missing = used && name.value === '';
      if (missing !== name.hasError('required')) {
        name.setErrors(missing ? { required: true } : null);
      }
    }
    return null;
  };

@Component({
  selector: 'app-meeting-point-form',
  imports: [
    EntityForm,
    FormSection,
    ImageUpload,
    SelectField,
    TextField,
    TextareaField,
  ],
  templateUrl: './meeting-point-form.html',
  styleUrl: './meeting-point-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MeetingPointForm {
  readonly meetingPoint = input<MeetingPointDetails>();
  readonly copyOf = input<MeetingPointDetails>();
  readonly languages = input<Language[]>();

  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly sanitizer = inject(DomSanitizer);

  protected readonly imageWriter = inject(MeetingPointsService).imageWriter;

  protected readonly form = computed(() => {
    const languages = this.languages();
    return languages ? this.meetingPointForm(languages) : undefined;
  });
  protected readonly formValue = computed(() => {
    const meetingPoint = this.meetingPoint();
    return meetingPoint ? toMeetingPointFormValue(meetingPoint) : undefined;
  });
  protected readonly copyValue = computed((): MeetingPointFormValue | undefined => {
    const copyOf = this.copyOf();
    return copyOf ? toMeetingPointFormValue(copyOf) : undefined;
  });

  protected readonly languageOptions = computed(() =>
    (this.languages() ?? []).map((language) => ({
      label: `${language.code} · ${language.name}${language.isDefault ? ' (default)' : ''}`,
      value: language.code,
    })),
  );
  protected readonly textsLanguage = computed(() =>
    this.formBuilder.control(this.languages()?.find((language) => language.isDefault)?.code ?? ''),
  );
  private readonly textsLanguageCode = toSignal(
    toObservable(this.textsLanguage).pipe(
      switchMap((control) => control.valueChanges.pipe(startWith(control.value))),
    ),
    { initialValue: '' },
  );
  protected readonly mapUrl = toSignal(
    toObservable(this.form).pipe(
      switchMap((form) => {
        const mapUrlControl = form?.controls.mapUrl;
        return mapUrlControl
          ? mapUrlControl.valueChanges.pipe(startWith(mapUrlControl.value))
          : EMPTY;
      }),
    ),
    { initialValue: '' },
  );

  protected readonly mapPreviewUrl = computed(() =>
  this.sanitizer.bypassSecurityTrustResourceUrl(this.mapUrl())
);

  protected readonly texts = computed(
    () => this.form()?.controls.texts.controls[this.textsLanguageCode()],
  );

  private meetingPointForm(languages: Language[]) {
    const defaultLanguageCode = languages.find((language) => language.isDefault)?.code;
    return this.formBuilder.group({
      texts: this.formBuilder.record<LanguageTextsGroup>(
        Object.fromEntries(languages.map((language) => [language.code, this.languageTextsGroup()])),
        { validators: [requiresNameInUsedLanguages(defaultLanguageCode)] },
      ),
      mapUrl: [
        '',
        [
          Validators.required,
          Validators.pattern(WEB_ADDRESS),
          Validators.maxLength(MAP_URL_MAX_LENGTH),
        ],
      ],
      images: this.formBuilder.control<readonly GalleryImage[]>([]),
    });
  }

  private readonly languageTextsGroup = (): LanguageTextsGroup =>
    this.formBuilder.group({
      name: ['', [Validators.maxLength(NAME_MAX_LENGTH)]],
      description: ['', [Validators.maxLength(DESCRIPTION_MAX_LENGTH)]],
    });
}
