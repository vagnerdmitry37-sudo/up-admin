import { NonNullableFormBuilder, Validators } from '@angular/forms';
import { CreateLanguageRequest, Language, UpdateLanguageRequest } from '@core/api/models';

export interface LanguageFormValue {
  code: string;
  name: string;
  nativeName: string;
}

export const languageFormGroup = (formBuilder: NonNullableFormBuilder) =>
  formBuilder.group({
    code: ['', [Validators.required, Validators.pattern('^[a-z]{2}$')]],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    nativeName: ['', [Validators.required, Validators.maxLength(100)]],
  });

export type LanguageFormGroup = ReturnType<typeof languageFormGroup>;

export const toLanguageFormValue = ({ code, name, nativeName }: Language): LanguageFormValue => ({
  code,
  name,
  nativeName,
});

export const toCreateLanguageRequest = ({
  code,
  name,
  nativeName,
}: LanguageFormValue): CreateLanguageRequest => ({ code, name, nativeName });

export const toUpdateLanguageRequest = ({
  id,
  name,
  nativeName,
}: LanguageFormValue & { id: string }): UpdateLanguageRequest => ({ id, name, nativeName });
