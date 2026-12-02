import { Component, inject, input } from '@angular/core';
import { WorkspaceState } from '@workspace/lib-core';
import { RuntimeUi, type UiRemoteLoader } from '@workspace/lib-ui-runtime';

@Component({
  selector: 'app-mfe2',
  imports: [RuntimeUi],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly uiRemoteLoader = input<UiRemoteLoader>();
  protected readonly workspace = inject(WorkspaceState);
  title: string = 'MFE2-You can edit this title in apps/mfe2/src/app/app.ts --- YoYo';
}
