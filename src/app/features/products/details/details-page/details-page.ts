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
import { ProductDetails } from '@core/api/models';
import { ContentLanguagesState } from '@core/content-languages-state.service';
import { ActionService } from '@shared/actions/action.service';
import { formDraft } from '@shared/form-draft/form-draft';
import { defaultLanguageCode } from '@shared/language-texts-section/language-options';
import { DetailsForm } from '../details-form/details-form';
import {
  CompleteDetailsFormValue,
  detailsFormGroup,
  toDetailsFormValue,
} from '../details-form-value';
import { DetailsService } from '../details.service';
import { ProductPageData } from '../product-page.resolver';

interface LoadedDetails {
  product?: ProductDetails;
}

@Component({
  selector: 'app-details-page',
  imports: [DetailsForm],
  templateUrl: './details-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetailsPage {
  id = input<string>();
  page = input<ProductPageData>();

  private detailsService = inject(DetailsService);
  private formBuilder = inject(NonNullableFormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  currencies = this.detailsService.currencies();
  private languages = inject(ContentLanguagesState).languages;
  details = computed((): LoadedDetails | undefined => {
    const page = this.page();
    if (!page || (this.id() && !page.product)) return;
    return { product: page.product };
  });

  form = computed(() => {
    const currencies = this.currencies.value()?.items;
    const languages = this.languages();
    return currencies && languages
      ? detailsFormGroup(this.formBuilder, currencies, languages)
      : undefined;
  });
  private draft = formDraft(this.form);

  constructor() {
    effect(() => {
      const form = this.form();
      const product = this.details()?.product;
      if (!form || !product) return;
      untracked(() => {
        const languages = this.languages() ?? [];
        this.draft.reset(toDetailsFormValue(product, defaultLanguageCode(languages)));
        form.controls.type.disable();
      });
    });

    inject(ActionService).register(() => ({
      save: {
        run: this.save,
        visible: this.draft.canSave,
      },
    }));
  }

  private save = async () => {
    const form = this.form();
    if (!form?.valid) return;
    const value = form.getRawValue() as CompleteDetailsFormValue;
    const id = this.details()?.product?.id;
    const saved = id
      ? await this.detailsService.update({ ...value, id })
      : await this.detailsService.create(value);
    if (!saved) return;
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { id: saved.id },
      queryParamsHandling: 'merge',
      replaceUrl: true,
      onSameUrlNavigation: 'reload',
    });
  };
}
