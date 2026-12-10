import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { SessionService } from '@core/session.service';
import { PageHeaderContentService } from '@shared/page-header-content/page-header-content';
import { ScrollPanel } from '@openng/optimus-ui/scrollpanel';
import { Toast } from '@openng/optimus-ui/toast';
import { Toolbar } from '@openng/optimus-ui/toolbar';
import { NavMenu } from './nav-menu/nav-menu';
import { ActionMenu } from './action-menu/action-menu';
import { PageHeader } from './page-header/page-header';

@Component({
  selector: 'app-shell',
  imports: [
    NgTemplateOutlet,
    RouterOutlet,
    ScrollPanel,
    Toolbar,
    NavMenu,
    Toast,
    ActionMenu,
    PageHeader,
  ],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Shell {
  private router = inject(Router);
  private sessionService = inject(SessionService);

  pageHeaderContent = inject(PageHeaderContentService).template;
  messageLife = 8000;

  async logout(): Promise<void> {
    await this.sessionService.logout();
    await this.router.navigateByUrl('/login');
  }
}
