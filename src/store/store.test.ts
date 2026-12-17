import { beforeEach, describe, expect, it, vi } from 'vitest';

// Без расширения storage.ts работает через localStorage (есть в jsdom).
vi.mock('@/lib/browser', () => ({ browser: {}, isExtension: false }));

const { useStore } = await import('./store');
const { defaultState } = await import('./defaults');
const { t, getLanguage } = await import('@/lib/i18n');

const S = () => useStore.getState();
const ws = () => S().workspaces.find((w) => w.id === S().activeWsId)!;
const board = (name: string) => ws().boards.find((b) => b.name === name)!;
const bm = (id: string) => ({ id, url: `https://e.com/${id}`, title: id });

beforeEach(() => {
  localStorage.clear();
  useStore.setState(defaultState());
});

describe('доски', () => {
  it('addBoard вставляет доску и уплотняет колонку', () => {
    S().addBoard(ws().id, 'New', 0, 0.5);
    const col0 = ws().boards.filter((b) => b.col === 0).sort((a, b) => a.row - b.row);
    expect(col0.map((b) => [b.name, b.row])).toEqual([
      ['Frequently used', 0],
      ['New', 1]
    ]);
  });

  it('deleteBoard уносит доску в корзину, restoreFromTrash возвращает', () => {
    const id = board('Work').id;
    S().addBookmark(id, bm('a'));
    S().deleteBoard(id);
    expect(ws().boards.some((b) => b.id === id)).toBe(false);
    expect(S().trash).toHaveLength(1);

    S().restoreFromTrash(S().trash[0].id);
    expect(S().trash).toHaveLength(0);
    expect(board('Work').bookmarks.map((b) => b.id)).toEqual(['a']);
  });

  it('insertBoardAt переносит доску в другую колонку перед целевой', () => {
    const work = board('Work').id;
    S().insertBoardAt(work, 0, 0, true);
    const col0 = ws().boards.filter((b) => b.col === 0).sort((a, b) => a.row - b.row);
    expect(col0.map((b) => b.name)).toEqual(['Work', 'Frequently used']);
    expect(ws().boards.filter((b) => b.col === 3)).toHaveLength(0);
  });
});

describe('закладки', () => {
  it('moveBookmark вставляет после целевой закладки в другой доске', () => {
    const from = board('Work').id;
    const to = board('Videos and films').id;
    S().addBookmark(from, bm('a'));
    S().addBookmark(to, bm('x'));
    S().addBookmark(to, bm('y'));
    S().moveBookmark('a', from, to, { bookmarkId: 'x', before: false });
    expect(board('Work').bookmarks).toHaveLength(0);
    expect(board('Videos and films').bookmarks.map((b) => b.id)).toEqual(['x', 'a', 'y']);
  });

  it('удалённая закладка восстанавливается в Inbox, если её доски больше нет', () => {
    const id = board('Work').id;
    S().addBookmark(id, bm('a'));
    S().deleteBookmark('a');
    S().deleteBoard(id);
    const entry = S().trash.find((e) => e.kind === 'bookmark')!;
    S().restoreFromTrash(entry.id);
    expect(board('Inbox').bookmarks.map((b) => b.id)).toEqual(['a']);
  });

  it('bulkDeleteBookmarks и bulkMoveBookmarks', () => {
    const work = board('Work').id;
    const vid = board('Videos and films').id;
    ['a', 'b', 'c'].forEach((id) => S().addBookmark(work, bm(id)));
    S().addBookmark(vid, bm('v'));

    S().bulkMoveBookmarks(['a', 'c'], vid);
    expect(board('Work').bookmarks.map((b) => b.id)).toEqual(['b']);
    expect(board('Videos and films').bookmarks.map((b) => b.id)).toEqual(['v', 'a', 'c']);

    S().bulkDeleteBookmarks(['b', 'v']);
    expect(board('Work').bookmarks).toHaveLength(0);
    expect(S().trash.map((e) => (e.kind === 'bookmark' ? e.data.id : '')).sort()).toEqual(['b', 'v']);
  });
});

describe('workspaces', () => {
  it('нельзя удалить последний workspace; при удалении активного переключаемся', () => {
    const first = ws().id;
    S().deleteWorkspace(first);
    expect(S().workspaces).toHaveLength(1);

    S().addWorkspace('Second');
    expect(S().activeWsId).not.toBe(first);
    S().deleteWorkspace(S().activeWsId);
    expect(S().activeWsId).toBe(first);
  });
});

describe('язык', () => {
  it('setLanguage сразу переключает t() и сохраняется в состоянии', () => {
    S().setLanguage('ru');
    expect(S().language).toBe('ru');
    expect(getLanguage()).toBe('ru');
    expect(t('settings')).toBe('Настройки');
    S().setLanguage('auto');
    expect(t('settings')).toBe('Settings');
  });
});

describe('значения по умолчанию', () => {
  it('новым пользователям тема берётся из системы, язык — из браузера', () => {
    expect(defaultState()).toMatchObject({ theme: 'system', language: 'auto' });
  });
});
