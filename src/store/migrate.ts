import { uid } from '@/lib/uid';
import { isLanguagePref } from '@/lib/i18n';
import type { State, Workspace } from './types';
import { DEFAULT_HOTKEYS, MAX_COLS, TRASH_TTL_MS } from './types';

export function migrateWorkspace(ws: Workspace): void {
  if (Array.isArray(ws.columns) && !Array.isArray(ws.boards)) {
    ws.boards = [];
    ws.columns.forEach((col, ci) => {
      (col.boards || []).forEach((b, ri) => {
        ws.boards.push({
          id: b.id || uid(),
          name: b.name,
          col: Math.min(ci, MAX_COLS - 1),
          row: ri,
          bookmarks: b.bookmarks || []
        });
      });
    });
    delete ws.columns;
  }
  if (!Array.isArray(ws.boards)) ws.boards = [];
  ws.cols = MAX_COLS;
  for (const b of ws.boards) {
    b.col = Math.max(0, Math.min(MAX_COLS - 1, b.col | 0));
    b.row = Math.max(0, b.row | 0);
  }
}

export function compactColumn(ws: Workspace, col: number): void {
  ws.boards
    .filter((b) => b.col === col)
    .sort((a, b) => a.row - b.row)
    .forEach((b, i) => {
      b.row = i;
    });
}

export function migrateState(s: State): State {
  if (!s.workspaces?.length) return s;
  if (!s.workspaces.find((w) => w.id === s.activeWsId)) {
    s.activeWsId = s.workspaces[0].id;
  }
  for (const w of s.workspaces) {
    migrateWorkspace(w);
    for (let c = 0; c < w.cols; c++) compactColumn(w, c);
  }
  if (!Array.isArray(s.trash)) s.trash = [];
  // авто-чистка корзины старше 30 дней
  const cutoff = Date.now() - TRASH_TTL_MS;
  s.trash = s.trash.filter((e) => e.deletedAt > cutoff);
  // defaults для новых полей (после обновления версии)
  if (typeof s.animations !== 'boolean') s.animations = true;
  if (typeof s.compact !== 'boolean') s.compact = false;
  if (typeof s.showFavicons !== 'boolean') s.showFavicons = true;
  if (typeof s.showDescriptions !== 'boolean') s.showDescriptions = true;
  if (typeof s.openInIncognito !== 'boolean') s.openInIncognito = false;
  if (!isLanguagePref(s.language)) s.language = 'auto';
  if (s.theme !== 'dark' && s.theme !== 'light' && s.theme !== 'system') s.theme = 'dark';
  // hotkeys — поле могло отсутствовать или быть неполным, дополняем дефолтами
  if (!s.hotkeys || typeof s.hotkeys !== 'object') s.hotkeys = { ...DEFAULT_HOTKEYS };
  else {
    for (const key of Object.keys(DEFAULT_HOTKEYS) as Array<keyof typeof DEFAULT_HOTKEYS>) {
      if (!(key in s.hotkeys)) s.hotkeys[key] = DEFAULT_HOTKEYS[key];
    }
  }
  return s;
}
