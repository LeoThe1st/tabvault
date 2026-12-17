import { defineManifest } from '@crxjs/vite-plugin';
import pkg from '../package.json';

// Строки манифеста берутся из public/_locales/<lang>/messages.json.

export default defineManifest({
  manifest_version: 3,
  name: '__MSG_extName__',
  version: pkg.version,
  description: '__MSG_extDescription__',
  default_locale: 'en',
  permissions: ['storage', 'bookmarks', 'tabs', 'unlimitedStorage'],
  // Только для загрузки заголовков страниц; запрашивается при первом использовании.
  optional_host_permissions: ['<all_urls>'],
  chrome_url_overrides: {
    newtab: 'src/newtab/index.html'
  },
  background: {
    service_worker: 'src/background/index.ts',
    type: 'module'
  },
  commands: {
    'save-current-tab': {
      suggested_key: { default: 'Ctrl+B', mac: 'Command+B' },
      description: '__MSG_cmdSaveTab__'
    }
  },
  action: {
    default_title: '__MSG_actionTitle__'
  }
});
