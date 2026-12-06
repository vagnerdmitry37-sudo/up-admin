import { afterNextRender, signal } from '@angular/core';

export const showClearAfterFirstRender = () => {
  const showClear = signal(false);
  afterNextRender(() => showClear.set(true));
  return showClear.asReadonly();
};
