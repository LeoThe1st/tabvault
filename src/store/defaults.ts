import { uid } from '@/lib/uid';
import type { State } from './types';
import { DEFAULT_HOTKEYS, MAX_COLS } from './types';
import { t } from '@/lib/i18n';

export function defaultState(): State {
  const wsId = uid();
  return {
    theme: 'system',
    language: 'auto',
    privacy: false,
    openInIncognito: false,
    animations: true,
    compact: false,
    showFavicons: true,
    showDescriptions: true,
    bgImage: null,
    hotkeys: { ...DEFAULT_HOTKEYS },
    activeWsId: wsId,
    trash: [],
    workspaces: [
      {
        id: wsId,
        name: t('defaultPageName'),
        cols: MAX_COLS,
        boards: [
          { id: uid(), name: t('defaultBoardFrequent'), col: 0, row: 0, bookmarks: [] },
          { id: uid(), name: t('defaultBoardStudy'), col: 1, row: 0, bookmarks: [] },
          { id: uid(), name: t('defaultBoardVideos'), col: 2, row: 0, bookmarks: [] },
          { id: uid(), name: t('defaultBoardWork'), col: 3, row: 0, bookmarks: [] }
        ]
      }
    ]
  };
}
