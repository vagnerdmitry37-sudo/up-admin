import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ObjectUtils } from '@openng/optimus-ui/utils';
import { map, startWith, switchMap } from 'rxjs';
import { EntityDraftPart, EntityDrafts } from '../entity-drafts/entity-drafts';

@Component({
  selector: 'app-entity-form',
  imports: [ReactiveFormsModule],
  templateUrl: './entity-form.html',
  styleUrl: './entity-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EntityForm {
  readonly form = input.required<FormGroup>();
  readonly value = input<object>();
  readonly copyOf = input<object>();
  readonly tabId = input<string>();

  private readonly entityDrafts = inject(EntityDrafts, { optional: true });
  private readonly savedValue = signal<unknown>(undefined);
  private readonly formState = toSignal(
    toObservable(this.form).pipe(
      switchMap((form) =>
        form.events.pipe(
          startWith(undefined),
          map(() => ({ value: form.getRawValue() as unknown, valid: form.valid })),
        ),
      ),
    ),
  );
  private readonly parts = signal<readonly EntityDraftPart[]>([]);
  private readonly formChanged = computed(() => {
    const state = this.formState();
    return state !== undefined && !ObjectUtils.equals(state.value, this.savedValue());
  });
  private readonly changed = computed(
    () => this.formChanged() || this.parts().some((part) => part.changed()),
  );
  private readonly valid = computed(() => this.formState()?.valid ?? true);

  constructor() {
    effect(() => {
      const form = this.form();
      const value = this.value();
      const copyOf = this.copyOf();
      untracked(() => {
        if (value) {
          form.reset(value);
        }
        this.savedValue.set(form.getRawValue());
        if (!value && copyOf) {
          form.reset(copyOf);
        }
      });
    });

    effect((onCleanup) => {
      const form = this.form();
      const tabId = this.tabId();
      const { entityDrafts } = this;
      if (entityDrafts && tabId !== undefined) {
        onCleanup(
          untracked(() =>
            entityDrafts.register({
              tabId,
              form,
              formChanged: this.formChanged,
              parts: this.parts,
              changed: this.changed,
              valid: this.valid,
            }),
          ),
        );
      }
    });
  }

  readonly addPart = (part: EntityDraftPart) => {
    this.parts.update((parts) => [...parts, part]);
    return () => this.parts.update((parts) => parts.filter((each) => each !== part));
  };
}
