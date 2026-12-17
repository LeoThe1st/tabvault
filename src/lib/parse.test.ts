import { describe, expect, it } from 'vitest';
import { parseUrls } from './parseUrls';
import { parseBookmarks } from './parseBookmarks';
import { normalizeUrl } from './normalizeUrl';
import { eventToCombo, isValidCombo } from './hotkeys';

describe('parseUrls', () => {
  it('достаёт URL из текста, срезает хвостовую пунктуацию и дубли', () => {
    const text = 'см. (https://a.com/x), и https://b.org/path?q=1. Ещё раз https://a.com/x';
    expect(parseUrls(text)).toEqual(['https://a.com/x', 'https://b.org/path?q=1']);
  });
  it('пустой текст и не-http ссылки', () => {
    expect(parseUrls('')).toEqual([]);
    expect(parseUrls('ftp://x.com mailto:a@b.c')).toEqual([]);
  });
});

describe('parseBookmarks', () => {
  it('разбирает Netscape HTML-экспорт с названиями', () => {
    const html = `<!DOCTYPE NETSCAPE-Bookmark-file-1>
      <DL><p>
        <DT><A HREF="https://a.com" ADD_DATE="1">Site A</A>
        <DT><A HREF="javascript:void(0)">bad</A>
        <DT><A HREF="https://b.com"></A>
        <DT><A HREF="https://a.com">Dup</A>
      </DL>`;
    expect(parseBookmarks(html)).toEqual([
      { url: 'https://a.com', title: 'Site A' },
      { url: 'https://b.com', title: undefined }
    ]);
  });
  it('без <a> работает как parseUrls', () => {
    expect(parseBookmarks('x https://a.com y')).toEqual([{ url: 'https://a.com' }]);
  });
});

describe('normalizeUrl', () => {
  it('добавляет https:// при отсутствии схемы', () => {
    expect(normalizeUrl('  example.com ')).toBe('https://example.com');
    expect(normalizeUrl('http://x.y')).toBe('http://x.y');
    expect(normalizeUrl('   ')).toBe('');
  });
});

describe('hotkeys', () => {
  const ev = (init: KeyboardEventInit) => new KeyboardEvent('keydown', init);
  it('eventToCombo не зависит от раскладки для букв', () => {
    expect(eventToCombo(ev({ key: 'л', code: 'KeyK', altKey: true }))).toBe('Alt+K');
    expect(eventToCombo(ev({ key: 'Shift', code: 'ShiftLeft', shiftKey: true }))).toBeNull();
    expect(eventToCombo(ev({ key: 'ArrowUp', code: 'ArrowUp', ctrlKey: true }))).toBe('Ctrl+↑');
  });
  it('isValidCombo требует модификатор, кроме F-клавиш', () => {
    expect(isValidCombo('K')).toBe(false);
    expect(isValidCombo('Alt+K')).toBe(true);
    expect(isValidCombo('F5')).toBe(true);
    expect(isValidCombo('Ctrl+Shift')).toBe(false);
    expect(isValidCombo(null)).toBe(false);
  });
});
