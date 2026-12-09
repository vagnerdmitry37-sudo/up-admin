import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MenuItem, OpenngIcons } from '@openng/optimus-ui/api';
import { Menu } from '@openng/optimus-ui/menu';
import { SpeedMenu } from '@shared/speed-menu/speed-menu';
import { ActionService } from '@shared/actions/action.service';
import { ActionSlot, immediateActionOf } from '@shared/actions/action-slot';
import { ImmediateAction } from '@shared/actions/immediate-action/immediate-action';
import { Router } from '@angular/router';
import { PageLoading } from '@core/page-loading';
import { navItems } from './nav-items';
import { currentItem } from './current-item';

@Component({
  selector: 'app-nav-menu',
  imports: [SpeedMenu, Menu, ImmediateAction],
  templateUrl: './nav-menu.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavMenu {
  protected readonly actions = inject(ActionService).actions;
  private readonly router = inject(Router);
  protected readonly pageLoading = inject(PageLoading);

  protected readonly openIcon = OpenngIcons.BARS;
  protected readonly closeIcon = OpenngIcons.TIMES;
  protected readonly open = signal(false);
  protected readonly menuMotion = { onBeforeLeave: () => this.open.set(false) };

  protected readonly slots: ActionSlot[] = [
    { name: 'back', label: 'Back', icon: OpenngIcons.ARROW_LEFT },
    { name: 'details', label: 'Details', icon: OpenngIcons.FILE_EDIT },
    { name: 'plan', label: 'Plan', icon: OpenngIcons.LIST },
    { name: 'schedule', label: 'Schedule', icon: OpenngIcons.CALENDAR_CLOCK },
  ];

  immediateAction = (slot: ActionSlot) => immediateActionOf(this.actions(), slot);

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
