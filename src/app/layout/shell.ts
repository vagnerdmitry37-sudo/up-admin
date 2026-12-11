import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PageHeaderContentService } from '@shared/page-header-content/page-header-content';
import { ScrollPanel } from '@openng/optimus-ui/scrollpanel';
import { Toast } from '@openng/optimus-ui/toast';
import { Toolbar } from '@openng/optimus-ui/toolbar';
import { NavMenu } from './nav-menu/nav-menu';
import { ActionMenu } from './action-menu/action-menu';

@Component({
  selector: 'app-shell',
  imports: [NgTemplateOutlet, RouterOutlet, ScrollPanel, Toolbar, NavMenu, Toast, ActionMenu],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Shell {
  pageHeaderContent = inject(PageHeaderContentService).template;
  messageLife = 8000;
}
