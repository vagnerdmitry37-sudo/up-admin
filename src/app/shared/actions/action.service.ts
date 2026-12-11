import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { UrlTree } from '@angular/router';

export interface RunAction {
  run: () => unknown;
  visible?: () => boolean;
}

export interface LinkAction {
  link: () => UrlTree | null;
  visible?: () => boolean;
}

export type Action = RunAction | LinkAction;

export interface Actions {
  create?: LinkAction | null;
  copy?: RunAction | null;
  invite?: RunAction | null;
  edit?: LinkAction | null;
  save?: RunAction | null;
  delete?: RunAction | null;
  back?: RunAction | null;
  details?: LinkAction | null;
  plan?: LinkAction | null;
  schedule?: LinkAction | null;
}

export type ActionName = keyof Actions;

export type ActionLayer = () => Actions | undefined;

const withoutHiddenActions = (actions: Actions): Actions =>
  Object.fromEntries(
    Object.entries(actions).map(([name, action]: [string, Action | null | undefined]) => [
      name,
      action?.visible?.() === false ? null : action,
    ]),
  );

@Injectable({ providedIn: 'root' })
export class ActionService {
  private layers = signal<ActionLayer[]>([]);

  actions = computed<Actions>(() =>
    withoutHiddenActions(Object.assign({}, ...this.layers().map((layer) => layer()))),
  );

  register(layer: ActionLayer): void {
    this.layers.update((layers) => [...layers, layer]);
    inject(DestroyRef).onDestroy(() =>
      this.layers.update((layers) => layers.filter((registered) => registered !== layer)),
    );
  }
}
