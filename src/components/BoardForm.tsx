import { useState } from 'react';
import { fetchTitleAndDesc } from '@/lib/fetchMeta';
import { ensureHostAccess } from '@/lib/hostAccess';
import { normalizeUrl } from '@/lib/normalizeUrl';
import { uid } from '@/lib/uid';
import { useStore } from '@/store/store';
import type { Board } from '@/store/types';
import { t } from '@/lib/i18n';

type Stage =
  | { kind: 'url' }
  | { kind: 'loading'; url: string }
  | { kind: 'meta'; url: string; title: string; desc: string };

interface Props {
  board: Board;
  onClose: () => void;
}

export function BoardForm({ board, onClose }: Props) {
  const addBookmark = useStore((s) => s.addBookmark);
  const [stage, setStage] = useState<Stage>({ kind: 'url' });
  const [urlValue, setUrlValue] = useState('');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');

  const startFetch = async () => {
    const url = normalizeUrl(urlValue);
    if (!url) return;
    // Запрос доступа должен идти первым await'ом — пока жив user gesture.
    const access = ensureHostAccess();
    setStage({ kind: 'loading', url });
    const meta = (await access) ? await fetchTitleAndDesc(url) : { title: '', desc: '' };
    setTitle(meta.title || url);
    setDesc(meta.desc || '');
    setStage({ kind: 'meta', url, title: meta.title || url, desc: meta.desc || '' });
  };

  if (stage.kind === 'loading') {
    return (
      <div className="fetching">
        <div className="spinner" />
        <span>{t('fetchingTitle')}</span>
      </div>
    );
  }

  if (stage.kind === 'meta') {
    const submit = () => {
      addBookmark(board.id, {
        id: uid(),
        url: stage.url,
        title: title.trim() || stage.url,
        description: desc.trim(),
        favIconUrl: ''
      });
      onClose();
    };
    return (
      <div
        className="board-form"
        onKeyDown={(e) => {
          if (e.key === 'Escape') onClose();
        }}
      >
        <input type="url" value={stage.url} readOnly />
        <input
          type="text"
          value={title}
          autoFocus
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              submit();
            }
          }}
        />
        <textarea
          maxLength={2000}
          placeholder={t('descriptionPlaceholder')}
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
        />
        <div className="counter">
          <span>{desc.length}</span>/2000
        </div>
        <div className="row">
          <button className="btn-primary" onClick={submit}>
            {t('addLink')}
          </button>
          <button className="btn-danger" onClick={onClose}>
            {t('cancel')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="board-form"
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
    >
      <input
        type="url"
        placeholder="https://example.com"
        autoFocus
        value={urlValue}
        onChange={(e) => setUrlValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            void startFetch();
          }
        }}
      />
      <div className="row">
        <button className="btn-primary" onClick={() => void startFetch()}>
          {t('addLink')}
        </button>
        <button className="btn-danger" onClick={onClose}>
          {t('cancel')}
        </button>
      </div>
    </div>
  );
}
