import { TestBed } from '@angular/core/testing';
import type { NativeFederationResult } from '@angular-architects/native-federation';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  loadUiRemoteComponent,
  provideUiPreload,
  provideUiRemote,
  UI_REMOTE_LOADER,
} from './ui-remote.provider';
import { ApplicationInitStatus } from '@angular/core';

class Card {}

describe('UI remote loader', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  function setup({ registered = false, preload = [] as string[] } = {}) {
    const loadRemoteModule = vi.fn().mockResolvedValue({ Card });
    const runtime = { loadRemoteModule };
    const initRemoteEntry = vi.fn().mockResolvedValue(runtime);
    const federation = { initRemoteEntry, loadRemoteModule } as unknown as NativeFederationResult;
    const fetchManifest = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ 'lib-ui': './remoteEntry.json' }),
    });
    vi.stubGlobal('fetch', fetchManifest);
    TestBed.configureTestingModule({
      providers: [
        provideUiRemote(federation, { registered }),
        ...(preload.length ? [provideUiPreload(...preload)] : []),
      ],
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

  it('exposes loaded components synchronously through peek', async () => {
    const { load } = setup();
    expect(load.peek('Card')).toBeUndefined();
    await load('Card');
    expect(load.peek('Card')).toBe(Card);
  });

  it('loads directly from an early-registered remote without fetching the manifest', async () => {
    const { load, fetchManifest, initRemoteEntry } = setup({ registered: true });
    expect(await load('Card')).toBe(Card);
    expect(fetchManifest).not.toHaveBeenCalled();
    expect(initRemoteEntry).not.toHaveBeenCalled();
  });

  it('registers on demand when early registration was skipped', async () => {
    const { load, fetchManifest, initRemoteEntry, loadRemoteModule } = setup({ registered: true });
    loadRemoteModule.mockRejectedValueOnce(new Error('unknown remote lib-ui'));
    expect(await load('Card')).toBe(Card);
    expect(fetchManifest).toHaveBeenCalledTimes(1);
    expect(initRemoteEntry).toHaveBeenCalledTimes(1);
  });

  it('preloads components before the app initializes', async () => {
    const { load } = setup({ registered: true, preload: ['Card'] });
    await TestBed.inject(ApplicationInitStatus).donePromise;
    expect(load.peek('Card')).toBe(Card);
  });

  class RemoteApp {}

  it('loads the lib-ui components a remote declares before its route component', async () => {
    const { load } = setup({ registered: true });
    const loadComponent = loadUiRemoteComponent(async () => ({ App: RemoteApp, uiComponents: ['Card'] }));
    expect(await TestBed.runInInjectionContext(loadComponent)).toBe(RemoteApp);
    expect(load.peek('Card')).toBe(Card);
  });

  it('loads a remote that declares no lib-ui components', async () => {
    const { loadRemoteModule } = setup({ registered: true });
    const loadComponent = loadUiRemoteComponent(async () => ({ App: RemoteApp }));
    expect(await TestBed.runInInjectionContext(loadComponent)).toBe(RemoteApp);
    expect(loadRemoteModule).not.toHaveBeenCalled();
  });

  it('stops waiting for a slow lib-ui after the preload timeout', async () => {
    vi.useFakeTimers();
    const { load, loadRemoteModule } = setup({ registered: true });
    loadRemoteModule.mockReturnValue(new Promise(() => undefined));
    const loadComponent = loadUiRemoteComponent(async () => ({ App: RemoteApp, uiComponents: ['Card'] }));
    const result = TestBed.runInInjectionContext(loadComponent);
    await vi.advanceTimersByTimeAsync(1500);
    expect(await result).toBe(RemoteApp);
    expect(load.peek('Card')).toBeUndefined();
  });
});
