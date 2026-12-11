import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { MenuItem, OpenngIcons } from '@openng/optimus-ui/api';
import { Menu } from '@openng/optimus-ui/menu';
import { SpeedMenu } from '@shared/speed-menu/speed-menu';
import { ActionService } from '@shared/actions/action.service';
import { ActionSlot, immediateActionOf } from '@shared/actions/action-slot';
import { ImmediateAction } from '@shared/actions/immediate-action/immediate-action';
import { Router } from '@angular/router';
import { injectTranslate } from '@core/interface-language/translate';
import { PageLoading } from '@core/page-loading';
import { navItems } from './nav-items';
import { currentItem } from './current-item';

@Component({
  selector: 'app-nav-menu',
  imports: [TranslocoPipe, SpeedMenu, Menu, ImmediateAction],
  templateUrl: './nav-menu.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NavMenu {
  actions = inject(ActionService).actions;
  private router = inject(Router);
  pageLoading = inject(PageLoading);

  openIcon = OpenngIcons.BARS;
  closeIcon = OpenngIcons.TIMES;
  open = signal(false);
  menuMotion = { onBeforeLeave: () => this.open.set(false) };

  slots: ActionSlot[] = [
    { name: 'back', label: 'actions.back', icon: OpenngIcons.ARROW_LEFT },
    { name: 'details', label: 'pages.details', icon: OpenngIcons.FILE_EDIT },
    { name: 'plan', label: 'pages.plan', icon: OpenngIcons.LIST },
    { name: 'schedule', label: 'pages.schedule', icon: OpenngIcons.CALENDAR_CLOCK },
  ];

  immediateAction = (slot: ActionSlot) => immediateActionOf(this.actions(), slot);

  private translate = injectTranslate();
  private navItems = navItems(this.router);
  items = computed<MenuItem[]>(() =>
    this.navItems.map((item) => ({
      ...item,
      label: this.translate(item.label),
      command: () => this.open.set(false),
    })),
  );

  private current = currentItem(this.router, this.navItems);

  icon = computed(() => {
    const currentItemIcon = this.current()?.icon || OpenngIcons.QUESTION_CIRCLE;
    return this.open() ? OpenngIcons.TIMES : currentItemIcon;
  });
}
