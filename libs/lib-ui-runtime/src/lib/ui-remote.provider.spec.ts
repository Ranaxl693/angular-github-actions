import { TestBed } from '@angular/core/testing';
// nx-ignore-next-line -- build-tool package; the runtime edge comes from federation-runtime
import type { NativeFederationResult } from '@angular-architects/native-federation';
// nx-ignore-next-line -- test tool, not shipped to the browser
import { afterEach, describe, expect, it, vi } from 'vitest';
import { provideUiRemote, UI_REMOTE_LOADER } from './ui-remote.provider';

class Card {}

describe('UI remote loader', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.unstubAllGlobals();
  });

  function setup() {
    const loadRemoteModule = vi.fn().mockResolvedValue({ Card });
    const runtime = { loadRemoteModule };
    const initRemoteEntry = vi.fn().mockResolvedValue(runtime);
    const fetchManifest = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ 'lib-ui': './remoteEntry.json' }),
    });
    vi.stubGlobal('fetch', fetchManifest);
    TestBed.configureTestingModule({
      providers: [provideUiRemote({ initRemoteEntry } as unknown as NativeFederationResult)],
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
