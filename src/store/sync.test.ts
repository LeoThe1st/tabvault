import { describe, expect, it, vi } from 'vitest';
import { createFakeBrowser } from '@/test/fakeBrowser';
import { defaultState } from './defaults';
import { PENDING_PREFIX } from './pending';
import { STORAGE_KEY, type State } from './types';

const fake = vi.hoisted(() => ({ current: null as ReturnType<typeof createFakeBrowser> | null }));
vi.mock('@/lib/browser', () => ({
  get browser() {
    return fake.current!.browser;
  },
  isExtension: true
}));

const until = async (cond: () => boolean) => {
  for (let i = 0; i < 50 && !cond(); i++) await new Promise((r) => setTimeout(r, 5));
  expect(cond()).toBe(true);
};

describe('сохранение вкладки при открытой странице TabVault', () => {
  it('сохранения из воркера попадают в Inbox и не теряются при параллельных правках', async () => {
    fake.current = createFakeBrowser();
    const initial = defaultState();
    fake.current.data[STORAGE_KEY] = { state: initial, version: 1 };
    // Одна вкладка сохранена, пока страница была закрыта.
    fake.current.data[PENDING_PREFIX + 'early'] = {
      id: 'early', url: 'https://early.dev', title: 'Early', favIconUrl: '', createdAt: 1
    };

    const { useStore, attachExternalSync } = await import('./store');
    const { enqueueSave } = await import('./pending');
    const detach = attachExternalSync();
    await useStore.persist.rehydrate();

    const inbox = () =>
      useStore.getState().workspaces[0].boards.find((b) => b.name === 'Inbox')?.bookmarks.map((b) => b.id) ?? [];
    await until(() => inbox().includes('early'));

    // Пользователь правит доску, и одновременно воркер сохраняет вкладку.
    const work = useStore.getState().workspaces[0].boards.find((b) => b.name === 'Work')!;
    useStore.getState().renameBoard(work.id, 'Job');
    await enqueueSave({ id: 'late', url: 'https://late.dev', title: 'Late', favIconUrl: '', createdAt: 2 });

    await until(() => inbox().includes('late'));
    await until(() => !Object.keys(fake.current!.data).some((k) => k.startsWith(PENDING_PREFIX)));

    const stored = (fake.current.data[STORAGE_KEY] as { state: State }).state;
    const ws = stored.workspaces[0];
    expect(ws.boards.find((b) => b.name === 'Inbox')!.bookmarks.map((b) => b.id)).toEqual(['late', 'early']);
    expect(ws.boards.some((b) => b.name === 'Job')).toBe(true);
    detach();
  });
});
