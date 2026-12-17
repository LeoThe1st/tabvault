import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { THEME_CACHE_KEY, cacheThemePref, resolveTheme, useResolvedTheme } from './theme';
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

describe('public/theme-init.js', () => {
  const src = readFileSync(path.resolve(__dirname, '../../public/theme-init.js'), 'utf-8');
  const run = (cached: string | null, systemDark: boolean) => {
    localStorage.clear();
    if (cached !== null) localStorage.setItem(THEME_CACHE_KEY, cached);
    vi.stubGlobal('matchMedia', () => ({ matches: systemDark }));
    delete document.documentElement.dataset.theme;
    new Function(src)();
    vi.unstubAllGlobals();
    return document.documentElement.dataset.theme;
  };

  it('читает тот же ключ, что пишет приложение', () => {
    expect(src).toContain(`'${THEME_CACHE_KEY}'`);
    cacheThemePref('light');
    expect(localStorage.getItem(THEME_CACHE_KEY)).toBe('light');
  });

  it('явная тема побеждает системную', () => {
    expect(run('light', true)).toBe('light');
    expect(run('dark', false)).toBe('dark');
  });

  it('system и новый пользователь — по системной теме', () => {
    expect(run('system', false)).toBe('light');
    expect(run('system', true)).toBe('dark');
    expect(run(null, false)).toBe('light');
    expect(run('garbage', true)).toBe('dark');
  });
});
