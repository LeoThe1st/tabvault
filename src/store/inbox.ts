import { uid } from '@/lib/uid';
import type { Board, Workspace } from './types';
import { INBOX_NAME } from './types';

/** Возвращает доску Inbox, создавая её в первой свободной ячейке при отсутствии. Мутирует ws. */
export function ensureInbox(ws: Workspace): Board {
  let inbox = ws.boards.find((b) => b.name === INBOX_NAME);
  if (inbox) return inbox;
  const occ = new Set(ws.boards.map((b) => `${b.col}-${b.row}`));
  for (let r = 0; r < 100; r++) {
    for (let c = 0; c < ws.cols; c++) {
      if (!occ.has(`${c}-${r}`)) {
        inbox = { id: uid(), name: INBOX_NAME, col: c, row: r, bookmarks: [] };
        ws.boards.push(inbox);
        return inbox;
      }
    }
  }
  inbox = { id: uid(), name: INBOX_NAME, col: 0, row: 0, bookmarks: [] };
  ws.boards.push(inbox);
  return inbox;
}
