import { browser, isExtension } from '@/lib/browser';
import { ensureInbox } from './inbox';
import type { State } from './types';

/**
 * Очередь вкладок, сохранённых через хоткей из background-воркера.
 *
 * Раньше воркер сам делал read-modify-write всего состояния, а открытая
 * новая вкладка параллельно писала тот же ключ — одна запись могла затереть
 * другую. Теперь у состояния один писатель (UI), а воркер кладёт каждое
 * сохранение под уникальный ключ `pending:<id>`: такие записи не конфликтуют.
 * UI применяет их к состоянию и удаляет ключи.
 */
export const PENDING_PREFIX = 'pending:';

export interface PendingSave {
  /** Он же станет id закладки — это делает применение идемпотентным. */
  id: string;
  url: string;
  title: string;
  favIconUrl: string;
  createdAt: number;
}

export async function enqueueSave(item: PendingSave): Promise<void> {
  await browser.storage.local.set({ [PENDING_PREFIX + item.id]: item });
}

export async function readPending(): Promise<PendingSave[]> {
  if (!isExtension) return [];
  const all = await browser.storage.local.get(null);
  return Object.entries(all)
    .filter(([k]) => k.startsWith(PENDING_PREFIX))
    .map(([, v]) => v as PendingSave)
    .filter((v) => v && typeof v.url === 'string' && typeof v.id === 'string');
}

export async function removePending(ids: string[]): Promise<void> {
  if (!isExtension || !ids.length) return;
  await browser.storage.local.remove(ids.map((id) => PENDING_PREFIX + id));
}

/** Вызывает cb, когда в storage появляются новые pending-записи. */
export function subscribePending(cb: () => void): () => void {
  if (!isExtension || !browser.storage.onChanged) return () => {};
  const listener = (changes: Record<string, { newValue?: unknown }>, area: string) => {
    if (area !== 'local') return;
    if (Object.entries(changes).some(([k, c]) => k.startsWith(PENDING_PREFIX) && c.newValue)) cb();
  };
  browser.storage.onChanged.addListener(listener);
  return () => browser.storage.onChanged.removeListener(listener);
}

/**
 * Добавляет сохранённые вкладки в Inbox активного workspace (новые — сверху).
 * Мутирует переданное состояние. Записи, чей id уже есть среди закладок или
 * в корзине, пропускаются: их уже применила эта или другая вкладка.
 * Возвращает true, если что-то изменилось.
 */
export function applyPending(state: Pick<State, 'workspaces' | 'activeWsId' | 'trash'>, items: PendingSave[]): boolean {
  if (!items.length || !state.workspaces.length) return false;
  const known = new Set<string>();
  for (const w of state.workspaces) for (const b of w.boards) for (const bm of b.bookmarks) known.add(bm.id);
  for (const e of state.trash) {
    if (e.kind === 'bookmark') known.add(e.data.id);
    else for (const bm of e.data.bookmarks) known.add(bm.id);
  }

  const fresh = items.filter((i) => !known.has(i.id)).sort((a, b) => a.createdAt - b.createdAt);
  if (!fresh.length) return false;

  const ws = state.workspaces.find((w) => w.id === state.activeWsId) || state.workspaces[0];
  const inbox = ensureInbox(ws);
  for (const i of fresh) {
    inbox.bookmarks.unshift({ id: i.id, url: i.url, title: i.title || i.url, favIconUrl: i.favIconUrl || '' });
  }
  return true;
}
