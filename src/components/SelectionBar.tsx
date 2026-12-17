import { useEffect } from 'react';
import { useSelection } from '@/contexts/SelectionContext';
import { useStore } from '@/store/store';
import { useDialogs } from '@/dialogs/DialogHost';
import { t } from '@/lib/i18n';

export function SelectionBar() {
  const dialogs = useDialogs();
  const { active, count, selectedIds, exit } = useSelection();
  const bulkDelete = useStore((s) => s.bulkDeleteBookmarks);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') exit();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [active, exit]);

  if (!active) return null;

  const onDelete = async () => {
    if (!count) return;
    const ok = await dialogs.confirm({
      title: t('deleteSelectedTitle'),
      message: t('deleteSelectedConfirm', count),
      confirmLabel: t('delete'),
      danger: true
    });
    if (!ok) return;
    bulkDelete([...selectedIds]);
    exit();
  };

  return (
    <div className="selection-bar">
      <span className="sb-hint">
        {t('selectionHint')}
      </span>
      <span className="sb-count">
        <b>{count}</b> {t('selectedSuffix')}
      </span>
      <button className="btn-danger-solid" disabled={!count} onClick={() => void onDelete()}>
        {t('delete')}
      </button>
      <button className="btn-ghost" onClick={exit}>
        {t('cancel')}
      </button>
      <button className="btn-primary" onClick={exit}>
        {t('done')}
      </button>
    </div>
  );
}
