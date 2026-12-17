import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import en from '../../public/_locales/en/messages.json';
import ru from '../../public/_locales/ru/messages.json';
import { formatMessage, t, timeAgo } from './i18n';

type Messages = Record<string, { message: string; placeholders?: Record<string, { content: string }> }>;
const locales: Record<string, Messages> = { en, ru };

const placeholdersIn = (m: string) => [...m.matchAll(/\$([A-Za-z0-9_]+)\$/g)].map((x) => x[1].toLowerCase()).sort();

describe('словари _locales', () => {
  it('en и ru содержат одинаковые ключи', () => {
    expect(Object.keys(ru).sort()).toEqual(Object.keys(en).sort());
  });

  it('ключи допустимы для chrome.i18n, плейсхолдеры объявлены и совпадают между языками', () => {
    for (const [lang, msgs] of Object.entries(locales)) {
      for (const [key, entry] of Object.entries(msgs)) {
        expect(key, `${lang}:${key}`).toMatch(/^[A-Za-z0-9_]+$/);
        expect(entry.message.trim(), `${lang}:${key}`).not.toBe('');
        const used = placeholdersIn(entry.message);
        expect(Object.keys(entry.placeholders ?? {}).sort(), `${lang}:${key}`).toEqual([...new Set(used)]);
        expect(used, `${lang}:${key} vs en`).toEqual(placeholdersIn((en as Messages)[key].message));
      }
    }
  });

  it('каждый ключ где-то используется в коде', () => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const f of readdirSync(dir)) {
        const p = path.join(dir, f);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.tsx?$/.test(f) && !f.includes('.test.')) files.push(p);
      }
    };
    walk(path.resolve(__dirname, '..'));
    const code = files.map((f) => readFileSync(f, 'utf-8')).join('\n');
    const unused = Object.keys(en).filter((k) => !code.includes(`'${k}'`) && !code.includes(`__MSG_${k}__`));
    expect(unused).toEqual([]);
  });
});

describe('t()', () => {
  it('подставляет плейсхолдеры так же, как браузер', () => {
    expect(t('deleteBoardConfirm', 'Work')).toBe('Delete board "Work" with all its links?');
    expect(t('trashWithCount', 3)).toBe('Trash (3)');
    expect(t('cancel')).toBe('Cancel');
  });

  it('formatMessage: несколько плейсхолдеров, $$ и отсутствующий аргумент', () => {
    const entry = {
      message: '$A$ and $B$ cost $$5',
      placeholders: { a: { content: '$2' }, b: { content: '$1' } }
    };
    expect(formatMessage(entry, ['x', 'y'])).toBe('y and x cost $5');
    expect(formatMessage(entry, [])).toBe('$2 and $1 cost $5');
  });
});

describe('timeAgo', () => {
  it('использует Intl и правильные единицы', () => {
    const now = Date.UTC(2026, 0, 10);
    expect(timeAgo(now - 5_000, now)).toMatch(/now/i);
    expect(timeAgo(now - 5 * 60_000, now)).toBe('5 minutes ago');
    expect(timeAgo(now - 3 * 3600_000, now)).toBe('3 hours ago');
    expect(timeAgo(now - 2 * 86400_000, now)).toBe('2 days ago');
  });
});
