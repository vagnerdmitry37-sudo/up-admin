import { computed, linkedSignal, untracked } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormGroup } from '@angular/forms';
import { ObjectUtils } from '@openng/optimus-ui/utils';
import { map, of, startWith, switchMap } from 'rxjs';

export const formDraft = <F extends FormGroup>(form: () => F | undefined) => {
  const currentForm = computed(form);
  const savedValue = linkedSignal<unknown>(() => currentForm()?.getRawValue());
  const formState = toSignal(
    toObservable(currentForm).pipe(
      switchMap((control) =>
        control
          ? control.events.pipe(
              startWith(undefined),
              map(() => ({ value: control.getRawValue() as unknown, valid: control.valid })),
            )
          : of(undefined),
      ),
    ),
  );
  const hasChanges = computed(() => {
    const state = formState();
    return state !== undefined && !ObjectUtils.equals(state.value, savedValue());
  });
  const canSave = computed(() => hasChanges() && Boolean(formState()?.valid));
  const reset = (value: Parameters<F['reset']>[0]) => {
    const control = untracked(currentForm);
    if (control) {
      control.reset(value);
      savedValue.set(control.getRawValue());
    }
  };
  return { hasChanges, canSave, reset };
};
