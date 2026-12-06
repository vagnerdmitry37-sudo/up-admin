import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  linkedSignal,
  signal,
} from '@angular/core';
import { MenuItem, OpenngIcons } from '@openng/optimus-ui/api';
import { Menu } from '@openng/optimus-ui/menu';
import { SpeedMenu } from '@shared/speed-menu/speed-menu';
import { BackAction } from '@shared/actions/back-action/back-action';
import { PlanAction } from '@shared/actions/plan-action/plan-action';
import { ScheduleAction } from '@shared/actions/schedule-action/schedule-action';
import { Schedule2Action } from '@shared/actions/schedule-2-action/schedule-2-action';
import { ActionName, ActionService } from '@shared/actions/action.service';
import { Router } from '@angular/router';
import { RequestTracker } from '@core/request-tracker/request-tracker';
import { ENTITY_NAMES, RequestOperation } from '@core/request-tracker/tracked-request';
import { navItems } from './nav-items';
import { currentItem } from './current-item';

const PAGE_DATA_OPERATIONS: readonly RequestOperation[] = ['list', 'get'];

interface ActionSlot extends MenuItem {
  name: ActionName;
}

@Component({
  selector: 'app-nav-menu',
  imports: [SpeedMenu, Menu, BackAction, PlanAction, ScheduleAction, Schedule2Action],
  templateUrl: './nav-menu.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavMenu {
  protected readonly actions = inject(ActionService).actions;
  private readonly router = inject(Router);
  private readonly requestTracker = inject(RequestTracker);

  private readonly pageDataStates = ENTITY_NAMES.flatMap((entity) =>
    PAGE_DATA_OPERATIONS.map((operation) => this.requestTracker.track(entity, operation)),
  );

  protected readonly loading = computed(() => this.pageDataStates.some((state) => state().loading));

  protected readonly failure = linkedSignal<(HttpErrorResponse | null)[], HttpErrorResponse | null>(
    {
      source: () => this.pageDataStates.map((state) => state().error),
      computation: (errors, previous) =>
        errors.find((error, index) => error && error !== previous?.source[index]) ??
        previous?.value ??
        null,
    },
  );

  protected readonly openIcon = OpenngIcons.BARS;
  protected readonly closeIcon = OpenngIcons.TIMES;
  protected readonly open = signal(false);
  protected readonly menuMotion = { onBeforeLeave: () => this.open.set(false) };

  protected readonly slots: ActionSlot[] = [
    { name: 'back' },
    { name: 'plan' },
    { name: 'schedule' },
    { name: 'schedule2' },
  ];

  protected readonly items: MenuItem[] = navItems(this.router).map((item) => ({
    ...item,
    command: () => this.open.set(false),
  }));

  private readonly current = currentItem(this.router, this.items);

  protected readonly icon = computed(() => {
    const currentItemIcon = this.current()?.icon || OpenngIcons.QUESTION_CIRCLE;
    return this.open() ? OpenngIcons.TIMES : currentItemIcon;
  });
}
