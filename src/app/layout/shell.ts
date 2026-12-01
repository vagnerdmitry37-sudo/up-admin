import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { SessionService } from '@core/session.service';
import { ScrollPanel } from '@openng/optimus-ui/scrollpanel';
import { Toast } from '@openng/optimus-ui/toast';
import { Toolbar } from '@openng/optimus-ui/toolbar';
import { NavMenu } from './nav-menu/nav-menu';
import { ActionMenu } from './action-menu/action-menu';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, ScrollPanel, Toolbar, NavMenu, Toast, ActionMenu],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Shell {
  private readonly router = inject(Router);
  private readonly sessionService = inject(SessionService);

  protected readonly messageLife = 8000;

  protected async logout(): Promise<void> {
    await this.sessionService.logout();
    await this.router.navigateByUrl('/login');
  }
}
