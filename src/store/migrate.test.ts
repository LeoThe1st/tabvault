import { describe, expect, it } from 'vitest';
import { compactColumn, migrateState, migrateWorkspace } from './migrate';
import { defaultState } from './defaults';
import { DEFAULT_HOTKEYS, TRASH_TTL_MS, type State, type Workspace } from './types';

describe('migrateWorkspace', () => {
  it('переносит legacy columns[] в boards[] с координатами', () => {
    const ws = {
      id: 'w',
      name: 'W',
      cols: 2,
      columns: [
        { boards: [{ name: 'A' }, { name: 'B', bookmarks: [{ id: 'x', url: 'u', title: 't' }] }] },
        { boards: [{ id: 'keep', name: 'C' }] }
      ]
    } as unknown as Workspace;
    migrateWorkspace(ws);
    expect(ws.columns).toBeUndefined();
    expect(ws.cols).toBe(4);
    expect(ws.boards.map((b) => [b.name, b.col, b.row])).toEqual([
      ['A', 0, 0],
      ['B', 0, 1],
      ['C', 1, 0]
    ]);
    expect(ws.boards[2].id).toBe('keep');
    expect(ws.boards[1].bookmarks).toHaveLength(1);
  });

  it('зажимает координаты в допустимые пределы', () => {
    const ws: Workspace = {
      id: 'w',
      name: 'W',
      cols: 4,
      boards: [{ id: 'a', name: 'A', col: 9, row: -3, bookmarks: [] }]
    };
    migrateWorkspace(ws);
    expect(ws.boards[0]).toMatchObject({ col: 3, row: 0 });
  });
});

describe('compactColumn', () => {
  it('перенумеровывает строки колонки подряд, сохраняя порядок', () => {
    const ws: Workspace = {
      id: 'w',
      name: 'W',
      cols: 4,
      boards: [
        { id: 'a', name: 'A', col: 0, row: 5, bookmarks: [] },
        { id: 'b', name: 'B', col: 0, row: 1.5, bookmarks: [] },
        { id: 'c', name: 'C', col: 1, row: 7, bookmarks: [] }
      ]
    };
    compactColumn(ws, 0);
    expect(ws.boards.map((b) => [b.id, b.row])).toEqual([
      ['a', 1],
      ['b', 0],
      ['c', 7]
    ]);
  });
});

describe('migrateState', () => {
  it('чистит корзину старше 30 дней и дополняет недостающие поля', () => {
    const s = defaultState() as Partial<State> as State;
    const now = Date.now();
    s.trash = [
      { id: 'old', kind: 'board', deletedAt: now - TRASH_TTL_MS - 1000, wsId: 'x', data: { id: 'b', name: 'B', col: 0, row: 0, bookmarks: [] } },
      { id: 'new', kind: 'board', deletedAt: now - 1000, wsId: 'x', data: { id: 'c', name: 'C', col: 0, row: 0, bookmarks: [] } }
    ];
    delete (s as Partial<State>).compact;
    s.hotkeys = { search: 'Ctrl+K' } as State['hotkeys'];
    s.activeWsId = 'missing';
    (s as { language: unknown }).language = 'klingon';
    (s as { theme: unknown }).theme = 'sepia';

    migrateState(s);

    expect(s.trash.map((e) => e.id)).toEqual(['new']);
    expect(s.compact).toBe(false);
    expect(s.hotkeys.search).toBe('Ctrl+K');
    expect(s.hotkeys.newBoard).toBe(DEFAULT_HOTKEYS.newBoard);
    expect(s.activeWsId).toBe(s.workspaces[0].id);
    expect(s.language).toBe('auto');
    expect(s.theme).toBe('dark');
  });
});
