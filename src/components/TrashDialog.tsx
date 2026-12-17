import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from '@/store/store';
import { useDialogs } from '@/dialogs/DialogHost';
import { faviconFor } from '@/lib/favicon';
import type { TrashEntry } from '@/store/types';
import { FolderIcon, RestoreIcon, TrashIcon } from './icons';
import { t, timeAgo } from '@/lib/i18n';

interface Props {
  onClose: () => void;
}


export function TrashDialog({ onClose }: Props) {
  const dialogs = useDialogs();
  const trash = useStore((s) => s.trash);
  const restore = useStore((s) => s.restoreFromTrash);
  const purge = useStore((s) => s.purgeFromTrash);
  const emptyTrash = useStore((s) => s.emptyTrash);

  const [open, setOpen] = useState(false);
  useEffect(() => {
    const r = requestAnimationFrame(() => setOpen(true));
    return () => cancelAnimationFrame(r);
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const onPurge = async (e: TrashEntry) => {
    const ok = await dialogs.confirm({
      title: t('deleteForever'),
      message:
        e.kind === 'board'
          ? t('deleteBoardForeverConfirm', e.data.name)
          : t('deleteLinkForeverConfirm', e.data.title || e.data.url),
      confirmLabel: t('delete'),
      danger: true
    });
    if (ok) purge(e.id);
  };

  const onEmpty = async () => {
    const ok = await dialogs.confirm({
      title: t('emptyTrash'),
      message: t('emptyTrashConfirm', trash.length),
      confirmLabel: t('emptyAction'),
      danger: true
    });
    if (ok) emptyTrash();
  };

  return createPortal(
    <div className={'modal' + (open ? ' open' : '')}>
      <div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{ width: 'min(560px, 92vw)' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <TrashIcon /> {t('trash')}
          </h2>
          <span style={{ color: 'var(--fg-mute)', fontSize: 12 }}>
            {t('trashRetention')}
          </span>
        </div>

        {trash.length === 0 ? (
          <div
            style={{
              padding: '40px 20px',
              textAlign: 'center',
              color: 'var(--fg-mute)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12
            }}
          >
            <TrashIcon width={42} height={42} style={{ opacity: 0.35 }} />
            <div>{t('trashEmpty')}</div>
          </div>
        ) : (
          <ul
            style={{
              listStyle: 'none',
              margin: 0,
              padding: 0,
              maxHeight: 380,
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 4
            }}
          >
            {trash.map((e) => (
              <li
                key={e.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '8px 10px',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--row-hover)'
                }}
              >
                {e.kind === 'bookmark' ? (
                  <img
                    src={e.data.favIconUrl || faviconFor(e.data.url)}
                    alt=""
                    style={{ width: 18, height: 18, flexShrink: 0 }}
                  />
                ) : (
                  <FolderIcon style={{ flexShrink: 0, opacity: 0.7 }} />
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      fontSize: 14
                    }}
                  >
                    {e.kind === 'bookmark' ? e.data.title || e.data.url : e.data.name}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--fg-mute)' }}>
                    {e.kind === 'bookmark'
                      ? `${t('trashLinkFrom', e.boardName)} • ${timeAgo(e.deletedAt)}`
                      : `${t('trashBoardInfo', e.data.bookmarks.length)} • ${timeAgo(e.deletedAt)}`}
                  </div>
                </div>
                <button
                  className="board-act"
                  title={t('restore')}
                  onClick={() => restore(e.id)}
                >
                  <RestoreIcon />
                </button>
                <button
                  className="board-act"
                  title={t('deleteForever')}
                  style={{ color: 'var(--danger)' }}
                  onClick={() => void onPurge(e)}
                >
                  <TrashIcon />
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="modal-actions" style={{ justifyContent: 'space-between' }}>
          {trash.length > 0 ? (
            <button className="btn-danger-solid" onClick={() => void onEmpty()}>
              {t('emptyTrash')}
            </button>
          ) : (
            <span />
          )}
          <button className="btn-ghost" onClick={onClose}>
            {t('close')}
          </button>
        </div>
      </div>
      <div style={{ position: 'fixed', inset: 0, zIndex: -1 }} onClick={onClose} />
    </div>,
    document.body
  );
}
