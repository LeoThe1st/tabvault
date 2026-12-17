import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from '@/store/store';
import { useDialogs } from '@/dialogs/DialogHost';
import { Toggle } from './Toggle';
import { HotkeysTab } from './HotkeysTab';
import { CloseIcon, GearIcon, TrashIcon } from './icons';
import { ensureHostAccess, hasHostAccess, revokeHostAccess } from '@/lib/hostAccess';
import { LANGUAGES, t, type LanguagePref, type MessageKey } from '@/lib/i18n';
import type { ThemePref } from '@/store/types';
import pkg from '../../package.json';

const THEME_OPTIONS: Array<[ThemePref, MessageKey]> = [
  ['system', 'themeSystem'],
  ['light', 'themeLight'],
  ['dark', 'themeDark']
];

const REPO = 'LeoThe1st/tabvault';
const VERSION = pkg.version;

interface Props {
  onClose: () => void;
}

type Tab = 'general' | 'hotkeys' | 'support';

export function SettingsModal({ onClose }: Props) {
  const [tab, setTab] = useState<Tab>('general');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const r = requestAnimationFrame(() => setOpen(true));
    return () => cancelAnimationFrame(r);
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return createPortal(
    <div className={'modal' + (open ? ' open' : '')} onClick={onClose}>
      <div className="settings-modal" onClick={(e) => e.stopPropagation()}>
        <aside className="settings-sidebar">
          <h2>{t('settings')}</h2>
          <nav className="settings-nav">
            <button
              className={'settings-nav-btn' + (tab === 'general' ? ' active' : '')}
              onClick={() => setTab('general')}
            >
              <GearIcon /> {t('tabGeneral')}
            </button>
            <button
              className={'settings-nav-btn' + (tab === 'hotkeys' ? ' active' : '')}
              onClick={() => setTab('hotkeys')}
            >
              <KeyboardIcon /> {t('hotkeysTitle')}
            </button>
            <button
              className={'settings-nav-btn' + (tab === 'support' ? ' active' : '')}
              onClick={() => setTab('support')}
            >
              <BugIcon /> {t('tabSupport')}
            </button>
          </nav>
        </aside>

        <div className="settings-content">
          <button className="settings-close" title={t('close')} onClick={onClose}>
            <CloseIcon />
          </button>
          {tab === 'general' && <GeneralTab />}
          {tab === 'hotkeys' && <HotkeysTab />}
          {tab === 'support' && <SupportTab />}
        </div>
      </div>
    </div>,
    document.body
  );
}

/* ===== General ===== */

function GeneralTab() {
  const dialogs = useDialogs();
  const theme = useStore((s) => s.theme);
  const setTheme = useStore((s) => s.setTheme);
  const language = useStore((s) => s.language);
  const setLanguage = useStore((s) => s.setLanguage);
  const animations = useStore((s) => s.animations);
  const setAnimations = useStore((s) => s.setAnimations);
  const compact = useStore((s) => s.compact);
  const setCompact = useStore((s) => s.setCompact);
  const showFavicons = useStore((s) => s.showFavicons);
  const setShowFavicons = useStore((s) => s.setShowFavicons);
  const showDescriptions = useStore((s) => s.showDescriptions);
  const setShowDescriptions = useStore((s) => s.setShowDescriptions);
  const reset = useStore((s) => s.reset);
  const [siteAccess, setSiteAccess] = useState<boolean | null>(null);

  useEffect(() => {
    void hasHostAccess().then(setSiteAccess);
  }, []);

  const onSiteAccess = (v: boolean) => {
    // permissions.request — первым вызовом, пока жив user gesture
    const op = v ? ensureHostAccess(true) : revokeHostAccess().then(() => false);
    void op.then(setSiteAccess, () => void hasHostAccess().then(setSiteAccess));
  };

  const onReset = async () => {
    const ok = await dialogs.confirm({
      title: t('reset'),
      message: t('resetAllConfirm'),
      confirmLabel: t('reset'),
      danger: true
    });
    if (ok) reset();
  };

  return (
    <>
      <h1 className="settings-h1">{t('tabGeneral')}</h1>

      <Section title={t('sectionAppearance')}>
        <SettingRow
          title={t('themeTitle')}
          desc={t('themeDesc')}
          control={
            <div className="seg">
              {THEME_OPTIONS.map(([value, label]) => (
                <button
                  key={value}
                  className={'seg-btn' + (theme === value ? ' active' : '')}
                  onClick={() => setTheme(value)}
                >
                  {t(label)}
                </button>
              ))}
            </div>
          }
        />
        <SettingRow
          title={t('languageTitle')}
          desc={t('languageDesc')}
          control={
            <div className="seg">
              {(['auto', ...LANGUAGES.map((l) => l.code)] as LanguagePref[]).map((code) => (
                <button
                  key={code}
                  lang={code === 'auto' ? undefined : code}
                  className={'seg-btn' + (language === code ? ' active' : '')}
                  onClick={() => setLanguage(code)}
                >
                  {code === 'auto' ? t('languageAuto') : LANGUAGES.find((l) => l.code === code)!.name}
                </button>
              ))}
            </div>
          }
        />
        <SettingRow
          title={t('animationsTitle')}
          desc={t('animationsDesc')}
          control={<Toggle checked={animations} onChange={setAnimations} label={t('animationsTitle')} />}
        />
        <SettingRow
          title={t('compactTitle')}
          desc={t('compactDesc')}
          control={<Toggle checked={compact} onChange={setCompact} label={t('compactTitle')} />}
        />
        <SettingRow
          title={t('faviconsTitle')}
          desc={t('faviconsDesc')}
          control={<Toggle checked={showFavicons} onChange={setShowFavicons} label={t('faviconsTitle')} />}
        />
        <SettingRow
          title={t('descriptionsTitle')}
          desc={t('descriptionsDesc')}
          control={
            <Toggle
              checked={showDescriptions}
              onChange={setShowDescriptions}
              label={t('descriptionsTitle')}
            />
          }
        />
      </Section>

      <Section title={t('sectionPermissions')}>
        <SettingRow
          title={t('siteAccessTitle')}
          desc={t('siteAccessDesc')}
          control={
            <Toggle
              checked={!!siteAccess}
              onChange={onSiteAccess}
              label={t('siteAccessToggle')}
            />
          }
        />
      </Section>

      <Section title={t('sectionDanger')}>
        <SettingRow
          title={t('resetAllTitle')}
          desc={t('resetAllDesc')}
          control={
            <button className="btn-danger-solid" onClick={() => void onReset()}>
              <TrashIcon /> {t('reset')}
            </button>
          }
        />
      </Section>
    </>
  );
}

/* ===== Support ===== */

function SupportTab() {
  const bugUrl = (() => {
    const title = encodeURIComponent('Bug: ');
    const body = encodeURIComponent(
      [
        '**What you expected to happen:**',
        '',
        '**What actually happened:**',
        '',
        '**Steps to reproduce:**',
        '1.',
        '2.',
        '3.',
        '',
        '**Environment:**',
        `- TabVault version: ${VERSION}`,
        `- Browser: ${navigator.userAgent}`,
        ''
      ].join('\n')
    );
    return `https://github.com/${REPO}/issues/new?title=${title}&body=${body}`;
  })();

  const issuesUrl = `https://github.com/${REPO}/issues`;

  return (
    <>
      <h1 className="settings-h1">{t('tabSupport')}</h1>

      <div className="support-card">
        <div className="support-card-title">{t('contactTitle')}</div>
        <p className="support-card-desc">
          {t('contactDesc')}{' '}
          <a href={issuesUrl} target="_blank" rel="noreferrer">
            {REPO}/issues
          </a>
        </p>
        <a className="support-btn" href={issuesUrl} target="_blank" rel="noreferrer">
          {t('goToGithub')}
        </a>
        <div className="support-version">{t('versionLabel', VERSION)}</div>
      </div>

      <div className="support-card">
        <div className="support-card-head">
          <div className="support-card-icon">
            <BugIcon />
          </div>
          <div>
            <div className="support-card-title">{t('bugTitle')}</div>
            <p className="support-card-desc">
              {t('bugDesc')}
            </p>
          </div>
        </div>

        <div className="support-list-title">{t('bugIncludeTitle')}</div>
        <ul className="support-list">
          <li>{t('bugInclude1')}</li>
          <li>{t('bugInclude2')}</li>
          <li>{t('bugInclude3')}</li>
          <li>{t('bugInclude4')}</li>
        </ul>

        <a className="support-btn" href={bugUrl} target="_blank" rel="noreferrer">
          {t('bugOpenForm')}
        </a>
        <div className="support-version">{t('bugFormNote')}</div>
      </div>
    </>
  );
}

/* ===== shared ===== */

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="settings-section">
      <h3 className="settings-section-title">{title}</h3>
      <div className="settings-section-body">{children}</div>
    </section>
  );
}

function SettingRow({
  title,
  desc,
  control
}: {
  title: string;
  desc: string;
  control: ReactNode;
}) {
  return (
    <div className="setting-row">
      <div className="setting-row-text">
        <div className="setting-row-title">{title}</div>
        <div className="setting-row-desc">{desc}</div>
      </div>
      <div className="setting-row-control">{control}</div>
    </div>
  );
}

function KeyboardIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width={18}
      height={18}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <path d="M6 10h.01" />
      <path d="M10 10h.01" />
      <path d="M14 10h.01" />
      <path d="M18 10h.01" />
      <path d="M6 14h.01" />
      <path d="M18 14h.01" />
      <path d="M10 14h4" />
    </svg>
  );
}

function BugIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width={18}
      height={18}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="8" y="6" width="8" height="14" rx="4" />
      <path d="M19 7l-3 2" />
      <path d="M5 7l3 2" />
      <path d="M19 13h-3" />
      <path d="M8 13H5" />
      <path d="M19 19l-3-2" />
      <path d="M5 19l3-2" />
      <path d="M9 6c0-1.7 1.3-3 3-3s3 1.3 3 3" />
    </svg>
  );
}
