import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { WorkspaceState } from '@workspace/lib-core/state';
import { AuthService } from '@workspace/lib-core/auth';
import { RuntimeUi } from '@workspace/lib-ui-runtime';
import { environment } from '../environments/environment';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet, RuntimeUi],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly auth = inject(AuthService);
  protected readonly workspace = inject(WorkspaceState);
  protected readonly environmentName = environment.environmentName;
  protected readonly title = signal('angular-github-actions-your-host !!!');
}
