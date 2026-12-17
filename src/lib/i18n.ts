import en from '../../public/_locales/en/messages.json';
import ru from '../../public/_locales/ru/messages.json';
import { browser, isExtension } from './browser';

/**
 * Локализация через стандартный механизм WebExtensions: строки лежат в
 * public/_locales/<lang>/messages.json, язык выбирает браузер по языку своего
 * интерфейса (en — по умолчанию, см. default_locale в манифесте).
 *
 * Тип ключей берётся из английского словаря, поэтому опечатку в ключе
 * поймает tsc. Вне расширения (тесты, vite preview) строки берутся из en.
 *
 * chrome.i18n не умеет менять язык на лету, поэтому при явном выборе языка
 * в настройках строки берутся из словарей, встроенных в бандл. Название
 * расширения и строки манифеста всё равно следуют языку браузера.
 */
export type MessageKey = keyof typeof en;

interface MessageEntry {
  message: string;
  placeholders?: Record<string, { content: string }>;
}

type Sub = string | number;

/** Языки интерфейса. name — самоназвание, его не переводим. */
export const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'ru', name: 'Русский' }
] as const;
export type LanguageCode = (typeof LANGUAGES)[number]['code'];
/** 'auto' — язык браузера. */
export type LanguagePref = 'auto' | LanguageCode;

const DICTS: Record<LanguageCode, Record<string, MessageEntry>> = { en, ru };

let current: LanguagePref = 'auto';

export function isLanguagePref(v: unknown): v is LanguagePref {
  return v === 'auto' || (typeof v === 'string' && v in DICTS);
}

/** Выбирает язык для t(). Вызывается стором при каждой смене настройки. */
export function setLanguage(pref: LanguagePref): void {
  current = isLanguagePref(pref) ? pref : 'auto';
}

export function getLanguage(): LanguagePref {
  return current;
}

// Лениво: модуль импортируется очень рано (defaults.ts), в том числе в тестах.
const i18nApi = () => (isExtension && browser.i18n ? browser.i18n : null);

/** Та же подстановка, что делает браузер: $name$ → content плейсхолдера, $1..$9 → аргументы. */
export function formatMessage(entry: MessageEntry, subs: string[]): string {
  const withPlaceholders = entry.message.replace(/\$([A-Za-z0-9_]+)\$/g, (m, name: string) => {
    const ph = entry.placeholders?.[name.toLowerCase()];
    return ph ? ph.content : m;
  });
  return withPlaceholders.replace(/\$(\d)/g, (m, n: string) => subs[Number(n) - 1] ?? m).replace(/\$\$/g, '$');
}

export function t(key: MessageKey, ...subs: Sub[]): string {
  const s = subs.map(String);
  if (current !== 'auto') {
    return formatMessage(DICTS[current][key] ?? (en as Record<string, MessageEntry>)[key], s);
  }
  const api = i18nApi();
  if (api) {
    const msg = api.getMessage(key, s);
    if (msg) return msg;
  }
  return formatMessage((en as Record<string, MessageEntry>)[key], s);
}

/** Язык интерфейса, на котором показываются строки (например, "ru" или "en"). */
export function uiLocale(): string {
  if (current !== 'auto') return current;
  const fromExt = i18nApi()?.getMessage('@@ui_locale');
  return (fromExt || (typeof navigator !== 'undefined' ? navigator.language : 'en')).replace('_', '-');
}

/** «5 минут назад» на языке интерфейса, с правильными склонениями. */
export function timeAgo(ts: number, now = Date.now()): string {
  const rtf = new Intl.RelativeTimeFormat(uiLocale(), { numeric: 'auto' });
  const sec = Math.max(0, Math.floor((now - ts) / 1000));
  if (sec < 60) return rtf.format(0, 'second');
  const min = Math.floor(sec / 60);
  if (min < 60) return rtf.format(-min, 'minute');
  const h = Math.floor(min / 60);
  if (h < 24) return rtf.format(-h, 'hour');
  return rtf.format(-Math.floor(h / 24), 'day');
}
