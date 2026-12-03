import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { inject } from '@angular/core';
import { WorkspaceState } from '@workspace/lib-core';
import { RuntimeUi } from '@workspace/lib-ui-runtime';
import { environment } from '../environments/environment';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet, RuntimeUi],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly workspace = inject(WorkspaceState);
  protected readonly environmentName = environment.environmentName;
  protected readonly title = signal('angular-github-actions-your-host !!!');
}
