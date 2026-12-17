import { useEffect, useState } from 'react';
import type { Theme, ThemePref } from '@/store/types';

const QUERY = '(prefers-color-scheme: dark)';

/** Итоговая тема: для 'system' — по настройке ОС/браузера. */
export function resolveTheme(pref: ThemePref, systemDark: boolean): Theme {
  if (pref === 'system') return systemDark ? 'dark' : 'light';
  return pref;
}

function systemPrefersDark(): boolean {
  return typeof matchMedia === 'function' && matchMedia(QUERY).matches;
}

/** Итоговая тема с подпиской на смену системной темы, пока страница открыта. */
export function useResolvedTheme(pref: ThemePref): Theme {
  const [systemDark, setSystemDark] = useState(systemPrefersDark);

  useEffect(() => {
    if (pref !== 'system' || typeof matchMedia !== 'function') return;
    const mql = matchMedia(QUERY);
    const onChange = () => setSystemDark(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [pref]);

  return resolveTheme(pref, systemDark);
}
