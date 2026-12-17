import { describe, expect, it } from 'vitest';
import { FIREFOX_SAVE_SHORTCUT, toFirefoxManifest } from './firefox-manifest.mjs';

const chrome = {
  manifest_version: 3,
  background: { service_worker: 'service-worker-loader.js', type: 'module' },
  optional_host_permissions: ['<all_urls>'],
  commands: {
    'save-current-tab': { suggested_key: { default: 'Ctrl+B', mac: 'Command+B' }, description: 'x' }
  }
};

describe('toFirefoxManifest', () => {
  it('заменяет service_worker на background.scripts c type module', () => {
    const ff = toFirefoxManifest(chrome);
    expect(ff.background).toEqual({ scripts: ['service-worker-loader.js'], type: 'module' });
  });
  it('меняет хоткей на не конфликтующий с Firefox', () => {
    const ff = toFirefoxManifest(chrome);
    expect(ff.commands['save-current-tab'].suggested_key).toEqual({
      default: FIREFOX_SAVE_SHORTCUT,
      mac: FIREFOX_SAVE_SHORTCUT
    });
  });
  it('добавляет gecko-настройки и не мутирует исходник', () => {
    const ff = toFirefoxManifest(chrome);
    expect(ff.browser_specific_settings.gecko).toMatchObject({
      id: 'tabvault@leothe1st.github.io',
      strict_min_version: '128.0',
      data_collection_permissions: { required: ['none'] }
    });
    expect(chrome.background.service_worker).toBe('service-worker-loader.js');
    expect(chrome.commands['save-current-tab'].suggested_key.default).toBe('Ctrl+B');
  });
});
