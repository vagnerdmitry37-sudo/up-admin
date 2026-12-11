import { NonNullableFormBuilder, Validators } from '@angular/forms';
import {
  CreateContentLanguageRequest,
  ContentLanguage,
  UpdateContentLanguageRequest,
} from '@core/api/models';

export interface ContentLanguageFormValue {
  code: string;
  name: string;
  nativeName: string;
}

export const contentLanguageFormGroup = (formBuilder: NonNullableFormBuilder) =>
  formBuilder.group({
    code: ['', [Validators.required, Validators.pattern('^[a-z]{2}$')]],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    nativeName: ['', [Validators.required, Validators.maxLength(100)]],
  });

export type ContentLanguageFormGroup = ReturnType<typeof contentLanguageFormGroup>;

export const toContentLanguageFormValue = ({
  code,
  name,
  nativeName,
}: ContentLanguage): ContentLanguageFormValue => ({
  code,
  name,
  nativeName,
});

export const toCreateContentLanguageRequest = ({
  code,
  name,
  nativeName,
}: ContentLanguageFormValue): CreateContentLanguageRequest => ({ code, name, nativeName });

export const toUpdateContentLanguageRequest = ({
  id,
  name,
  nativeName,
}: ContentLanguageFormValue & { id: string }): UpdateContentLanguageRequest => ({
  id,
  name,
  nativeName,
});
