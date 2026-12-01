import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { UrlTree } from '@angular/router';
import { TrackedRequest } from '@core/request-tracker/tracked-request';

export interface RunAction {
  run: () => unknown;
  disabled?: () => boolean;
  request?: TrackedRequest;
}

export interface LinkAction {
  link: () => UrlTree | null;
  disabled?: () => boolean;
}

export type Action = RunAction | LinkAction;

export interface Actions {
  create?: LinkAction | null;
  edit?: LinkAction | null;
  save?: RunAction | null;
  delete?: RunAction | null;
  back?: RunAction | null;
}

export type ActionName = keyof Actions;

export type ActionLayer = () => Actions;

@Injectable({ providedIn: 'root' })
export class ActionService {
  private readonly layers = signal<ActionLayer[]>([]);

  readonly actions = computed<Actions>(() =>
    Object.assign({}, ...this.layers().map((layer) => layer())),
  );

  register(layer: ActionLayer): void {
    this.layers.update((layers) => [...layers, layer]);
    inject(DestroyRef).onDestroy(() =>
      this.layers.update((layers) => layers.filter((registered) => registered !== layer)),
    );
  }
}
