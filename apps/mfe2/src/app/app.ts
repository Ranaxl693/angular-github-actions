import { Component, inject, input } from '@angular/core';
import { WorkspaceState } from '@workspace/lib-core';
import { RuntimeButton, RuntimeCard, type UiRemoteLoader } from '@workspace/ui-runtime';

@Component({
  selector: 'app-mfe2',
  imports: [RuntimeButton, RuntimeCard],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly uiRemoteLoader = input<UiRemoteLoader>();
  protected readonly workspace = inject(WorkspaceState);
  title: string = 'MFE2-You can edit this title in apps/mfe2/src/app/app.ts';
}
