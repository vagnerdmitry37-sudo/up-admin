import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductDetails } from '@core/api/models';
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

interface LoadedDetails {
  product?: ProductDetails;
}

@Component({
  selector: 'app-details-page',
  imports: [DetailsForm],
  templateUrl: './details-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetailsPage implements OnInit {
  id = input<string>();

  private detailsService = inject(DetailsService);
  private formBuilder = inject(NonNullableFormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);

  currencies = this.detailsService.currencies();
  languages = this.detailsService.languages();
  details = signal<LoadedDetails | undefined>(undefined);

  form = computed(() => {
    const currencies = this.currencies.value()?.items;
    const languages = this.languages.value()?.items;
    return currencies && languages
      ? detailsFormGroup(this.formBuilder, currencies, languages)
      : undefined;
  });
  private draft = formDraft(this.form);

  constructor() {
    effect(() => {
      const form = this.form();
      const product = this.details()?.product;
      if (!form || !product) {
        return;
      }
      untracked(() => {
        const languages = this.languages.value()?.items ?? [];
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

  ngOnInit() {
    const id = this.id();
    if (id) {
      this.load(id);
    } else {
      this.details.set({});
    }
  }

  private load = (id: string) =>
    this.detailsService
      .product(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((product) => {
        if (product) {
          this.details.set({ product });
        }
      });

  private save = async () => {
    const form = this.form();
    if (!form?.valid) {
      return;
    }
    const value = form.getRawValue() as CompleteDetailsFormValue;
    const id = this.details()?.product?.id;
    const saved = id
      ? await this.detailsService.update({ ...value, id })
      : await this.detailsService.create(value);
    if (!saved) {
      return;
    }
    this.details.set({ product: saved });
    await this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { id: saved.id },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  };
}
