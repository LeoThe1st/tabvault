// Превращает Chrome MV3 manifest (как его собрал crxjs) в вариант для Firefox 128+.
// Вынесено отдельно от build-firefox.mjs, чтобы покрыть тестами.

export const EXTENSION_ID = 'tabvault@leothe1st.github.io';
export const STRICT_MIN_VERSION = '128.0';

/** В Firefox Ctrl+B открывает боковую панель закладок — берём свободное сочетание. */
export const FIREFOX_SAVE_SHORTCUT = 'Alt+Shift+B';

/**
 * @param {Record<string, any>} chromeManifest
 * @returns {Record<string, any>}
 */
export function toFirefoxManifest(chromeManifest) {
  const m = structuredClone(chromeManifest);

  // Firefox не поддерживает background.service_worker: нужен background.scripts.
  // Лоадер crxjs — ES-модуль, поэтому сохраняем type: 'module'.
  if (m.background?.service_worker) {
    const { service_worker, type } = m.background;
    m.background = { scripts: [service_worker] };
    if (type) m.background.type = type;
  }

  const save = m.commands?.['save-current-tab'];
  if (save) {
    save.suggested_key = { default: FIREFOX_SAVE_SHORTCUT, mac: FIREFOX_SAVE_SHORTCUT };
  }

  m.browser_specific_settings = {
    gecko: {
      id: EXTENSION_ID,
      strict_min_version: STRICT_MIN_VERSION,
      // Расширение ничего не отправляет на сервера.
      data_collection_permissions: { required: ['none'] }
    }
  };

  return m;
}
