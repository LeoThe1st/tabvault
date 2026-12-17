import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resolveTheme, useResolvedTheme } from './theme';
import type { ThemePref } from '@/store/types';

describe('resolveTheme', () => {
  it('явный выбор побеждает, system следует ОС', () => {
    expect(resolveTheme('dark', false)).toBe('dark');
    expect(resolveTheme('light', true)).toBe('light');
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
  });
});

describe('useResolvedTheme', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('переключается, когда меняется системная тема', () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    const listeners = new Set<() => void>();
    const mql = {
      matches: true,
      addEventListener: (_: string, l: () => void) => listeners.add(l),
      removeEventListener: (_: string, l: () => void) => listeners.delete(l)
    };
    vi.stubGlobal('matchMedia', () => mql);

    const seen: string[] = [];
    function Probe({ pref }: { pref: ThemePref }) {
      seen.push(useResolvedTheme(pref));
      return null;
    }
    const root = createRoot(document.createElement('div'));
    act(() => root.render(createElement(Probe, { pref: 'system' })));
    expect(seen.at(-1)).toBe('dark');

    mql.matches = false;
    act(() => listeners.forEach((l) => l()));
    expect(seen.at(-1)).toBe('light');

    // Явная тема не слушает систему.
    act(() => root.render(createElement(Probe, { pref: 'dark' })));
    expect(seen.at(-1)).toBe('dark');
    expect(listeners.size).toBe(0);
    act(() => root.unmount());
  });
});
