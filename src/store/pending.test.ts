import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createFakeBrowser } from '@/test/fakeBrowser';
import type { State } from './types';

const fake = vi.hoisted(() => ({ current: null as ReturnType<typeof createFakeBrowser> | null }));
vi.mock('@/lib/browser', () => ({
  get browser() {
    return fake.current!.browser;
  },
  isExtension: true
}));

const { applyPending, enqueueSave, readPending, removePending, PENDING_PREFIX } = await import('./pending');

function state(): Pick<State, 'workspaces' | 'activeWsId' | 'trash'> {
  return {
    activeWsId: 'ws1',
    trash: [],
    workspaces: [
      { id: 'ws0', name: 'Other', cols: 4, boards: [] },
      { id: 'ws1', name: 'Home', cols: 4, boards: [{ id: 'b1', name: 'Work', col: 0, row: 0, bookmarks: [] }] }
    ]
  };
}

const item = (id: string, createdAt: number) => ({
  id,
  url: `https://example.com/${id}`,
  title: `T ${id}`,
  favIconUrl: '',
  createdAt
});

describe('applyPending', () => {
  it('создаёт Inbox в активном workspace и кладёт новые сверху', () => {
    const s = state();
    expect(applyPending(s, [item('b', 2), item('a', 1)])).toBe(true);
    const ws = s.workspaces[1];
    const inbox = ws.boards.find((b) => b.name === 'Inbox')!;
    expect(inbox).toBeDefined();
    expect(inbox.bookmarks.map((b) => b.id)).toEqual(['b', 'a']);
    expect(s.workspaces[0].boards).toHaveLength(0);
  });

  it('идемпотентно: повторное применение ничего не меняет', () => {
    const s = state();
    applyPending(s, [item('a', 1)]);
    expect(applyPending(s, [item('a', 1)])).toBe(false);
    const inbox = s.workspaces[1].boards.find((b) => b.name === 'Inbox')!;
    expect(inbox.bookmarks).toHaveLength(1);
  });

  it('не воскрешает закладку, уже удалённую в корзину', () => {
    const s = state();
    s.trash.push({
      id: 't1',
      kind: 'bookmark',
      deletedAt: Date.now(),
      wsId: 'ws1',
      boardId: 'b1',
      boardName: 'Work',
      data: { id: 'a', url: 'https://example.com/a', title: 'a' }
    });
    expect(applyPending(s, [item('a', 1)])).toBe(false);
  });

  it('при неизвестном activeWsId использует первый workspace', () => {
    const s = state();
    s.activeWsId = 'nope';
    applyPending(s, [item('a', 1)]);
    expect(s.workspaces[0].boards[0].name).toBe('Inbox');
  });
});

describe('очередь в storage', () => {
  beforeEach(() => {
    fake.current = createFakeBrowser();
  });

  it('каждое сохранение пишется под своим ключом и не затирает другие', async () => {
    await Promise.all([enqueueSave(item('a', 1)), enqueueSave(item('b', 2))]);
    expect(Object.keys(fake.current!.data).sort()).toEqual([PENDING_PREFIX + 'a', PENDING_PREFIX + 'b']);
    const got = await readPending();
    expect(got.map((i) => i.id).sort()).toEqual(['a', 'b']);
  });

  it('readPending игнорирует чужие ключи, removePending удаляет только указанные', async () => {
    fake.current!.data.state = { state: {}, version: 1 };
    await enqueueSave(item('a', 1));
    await enqueueSave(item('b', 2));
    await removePending(['a']);
    expect((await readPending()).map((i) => i.id)).toEqual(['b']);
    expect(fake.current!.data.state).toBeDefined();
  });
});
