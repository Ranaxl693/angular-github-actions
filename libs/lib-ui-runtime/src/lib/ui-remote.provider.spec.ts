import { TestBed } from '@angular/core/testing';
import type { NativeFederationResult } from '@angular-architects/native-federation';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { provideUiRemote, UI_REMOTE_LOADER } from './ui-remote.provider';

class Card {}

describe('UI remote loader', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.unstubAllGlobals();
  });

  function setup(releaseManifest?: string) {
    const loadRemoteModule = vi.fn().mockResolvedValue({ Card });
    const runtime = { loadRemoteModule };
    const initRemoteEntry = vi.fn().mockResolvedValue(runtime);
    const fetchManifest = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ 'lib-ui': './remoteEntry.json' }),
    });
    vi.stubGlobal('fetch', fetchManifest);
    TestBed.configureTestingModule({
      providers: [provideUiRemote({ initRemoteEntry } as unknown as NativeFederationResult, releaseManifest)],
    });
    return { load: TestBed.inject(UI_REMOTE_LOADER), fetchManifest, initRemoteEntry, loadRemoteModule };
  }

  it('shares in-flight requests and caches successful components', async () => {
    const { load, fetchManifest, initRemoteEntry, loadRemoteModule } = setup();
    const first = load('Card');
    expect(load('Card')).toBe(first);
    expect(await first).toBe(Card);
    expect(await load('Card')).toBe(Card);
    expect(fetchManifest).toHaveBeenCalledTimes(1);
    expect(initRemoteEntry).toHaveBeenCalledTimes(1);
    expect(loadRemoteModule).toHaveBeenCalledTimes(1);
  });

  it('preserves the release version supplied by the manifest', async () => {
    const manifest = new URL('remotes/lib-ui/ui-federation.manifest.json', document.baseURI);
    const { load, fetchManifest, initRemoteEntry } = setup(manifest.href);
    fetchManifest.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ 'lib-ui': './remoteEntry.json?v=release1' }),
    });
    await load('Card');
    expect(initRemoteEntry).toHaveBeenCalledWith(
      new URL('./remoteEntry.json?v=release1', manifest).href,
      'lib-ui',
    );
  });

  it('uses the legacy manifest if the UI owner has not published its manifest yet', async () => {
    const { load, fetchManifest } = setup('./remotes/lib-ui/ui-federation.manifest.json');
    fetchManifest.mockResolvedValueOnce({ ok: false, status: 404 });
    expect(await load('Card')).toBe(Card);
    expect(fetchManifest.mock.calls.map(([url]) => String(url))).toEqual([
      new URL('./remotes/lib-ui/ui-federation.manifest.json', document.baseURI).href,
      new URL('ui-federation.manifest.json', document.baseURI).href,
    ]);
  });

  it('allows a subsequent request after manifest failure', async () => {
    const { load, fetchManifest } = setup();
    fetchManifest.mockRejectedValueOnce(new Error('offline'));
    await expect(load('Card')).rejects.toThrow('offline');
    expect(await load('Card')).toBe(Card);
    expect(fetchManifest).toHaveBeenCalledTimes(2);
  });

  it('evicts failed component requests without refetching a valid manifest', async () => {
    const { load, fetchManifest, loadRemoteModule } = setup();
    loadRemoteModule.mockResolvedValueOnce({});
    await expect(load('Card')).rejects.toThrow('did not export Card');
    expect(await load('Card')).toBe(Card);
    expect(fetchManifest).toHaveBeenCalledTimes(1);
  });
});
