<div align="center">

# 🗂️ TabVault

**Visual bookmark manager that takes over your new tab page.**
**Визуальный менеджер закладок на новой вкладке браузера.**

[![Latest Release](https://img.shields.io/github/v/release/LeoThe1st/tabvault?style=flat-square&color=6d28d9)](https://github.com/LeoThe1st/tabvault/releases/latest)
[![CI](https://github.com/LeoThe1st/tabvault/actions/workflows/ci.yml/badge.svg)](https://github.com/LeoThe1st/tabvault/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-GPL--3.0-blue?style=flat-square)](LICENSE)
[![Built with](https://img.shields.io/badge/built%20with-React%20%2B%20TS%20%2B%20Vite-61dafb?style=flat-square)](#-tech-stack)
[![Manifest V3](https://img.shields.io/badge/MV3-Chrome%20%E2%80%A2%20Firefox%20128%2B-brightgreen?style=flat-square)](https://developer.chrome.com/docs/extensions/mv3/intro/)

[English](#-tabvault-en) · [Русский](#-tabvault-ru)

</div>

---

## 🇬🇧 TabVault (EN)

Organize your bookmarks as **drag-and-drop boards** on a clean new-tab page. Multiple workspaces, automatic page titles, soft-delete trash, bulk selection, incognito-open mode, and more — all running 100% locally, no servers, no tracking. Works in Chrome and Chromium-based browsers, and in Firefox 128+.

### 🆕 What's new in 2.1.0

- **Firefox works properly.** Quick save and the toolbar button now run in Firefox, and quick save uses `Alt+Shift+B` there.
- **English and Russian UI.** The language follows your browser by default, or pick one in Settings.
- **System theme.** Choose Light, Dark or System; System follows your OS and is the default for new installs.
- **No flash on load.** The page opens in the right theme from the first frame, without default boards or unblurred bookmarks flashing.
- **Fewer permissions.** Access to all sites is now optional and only asked for when TabVault needs to fetch a page title.
- **No lost quick saves.** Saving a tab while TabVault is open no longer risks overwriting other changes.

See the [release notes](https://github.com/LeoThe1st/tabvault/releases/tag/v2.1.0) for details.

### ✨ Features

| | |
|---|---|
| 🗂️ **Workspaces** | Multiple independent pages, each with its own board grid |
| 🎯 **Drag-and-drop boards** | 4-column flexible grid; rearrange boards across columns |
| 🔗 **Smart bookmarks** | Title, URL, description, favicon — added inline, with the page title fetched for you |
| ⌨️ **Quick save** | `Ctrl+B` / `Cmd+B` (Firefox: `Alt+Shift+B`) saves the current tab to the Inbox board |
| 📥 **Imports** | From browser bookmarks, a bookmarks HTML export, or any text/file containing URLs |
| 🗑️ **Soft-delete trash** | 30-day recovery window; restore or purge anytime |
| ☑️ **Bulk selection** | Multi-select bookmarks to move or delete in one go |
| 🕶️ **Incognito mode** | Toggle to open every clicked link in an incognito window |
| 🌓 **Themes & privacy** | Light, dark or system theme; on-the-fly blur to hide bookmarks |
| 🖼️ **Custom wallpapers** | Upload an image or paste a URL |
| 🌍 **English & Russian** | Follows your browser's language, or pick one in Settings |
| ⌨️ **Custom hotkeys** | Rebind shortcuts for search, settings, trash, new board and more |
| ⚙️ **Visual settings** | Toggles for animations, compact mode, favicons, descriptions |

### 📥 Install (users)

Each release ships two zips on the [releases page](https://github.com/LeoThe1st/tabvault/releases/latest).

#### Chrome / Edge / Brave / Opera / Vivaldi
1. Download `tabvault-chrome-vX.X.X.zip`
2. Extract the archive
3. Open `chrome://extensions`
4. Enable **Developer mode** (top-right toggle)
5. Click **Load unpacked** and select the extracted folder

#### Firefox (128+)
1. Download `tabvault-firefox-vX.X.X.zip`
2. Extract the archive
3. Open `about:debugging#/runtime/this-firefox`
4. Click **Load Temporary Add-on…** and select `manifest.json` inside the extracted folder

> Firefox removes temporary add-ons when it restarts, so repeat step 4 after a restart.
>
> In Firefox the quick-save shortcut is `Alt+Shift+B`, because `Ctrl+B` opens the bookmarks sidebar. Any shortcut can be changed in `about:addons` → ⚙️ → **Manage Extension Shortcuts** (Chrome: `chrome://extensions/shortcuts`).

#### 🔐 Permissions
- `storage`, `unlimitedStorage` — your boards live in local extension storage.
- `bookmarks` — import from the browser's bookmarks.
- `tabs` — quick save reads the active tab's URL and title.
- **Access to all sites is optional.** It is only used to fetch a page's title and description when you add or import a bookmark. TabVault asks for it the first time, and you can toggle it in **Settings → General → Permissions**. Without it, the URL is used as the title.

### 🛠️ Build from source (developers)

Requires Node.js 20+.

```bash
git clone https://github.com/LeoThe1st/tabvault.git
cd tabvault
npm install
npm run dev              # Vite dev-server with HMR (writes to dist/)
npm run build            # Chrome bundle in dist/
npm run build:firefox    # Firefox bundle in dist-firefox/
npm run typecheck
npm test                 # unit tests (Vitest)
```

Then load `dist/` (Chrome) or `dist-firefox/` (Firefox) as an unpacked extension.

CI runs typecheck, tests, both builds and Mozilla's `addons-linter` on every push and pull request. Pushing a `v*` tag builds both zips and publishes a release.

### 🧰 Tech stack

- **[Vite](https://vitejs.dev/)** + **[@crxjs/vite-plugin](https://github.com/crxjs/chrome-extension-tools)** — MV3 build with HMR
- **[React 18](https://react.dev/)** + **[TypeScript](https://www.typescriptlang.org/)**
- **[Zustand](https://github.com/pmndrs/zustand)** + persist middleware over `chrome.storage.local`
- **[@dnd-kit](https://dndkit.com/)** — drag-and-drop
- **[webextension-polyfill](https://github.com/mozilla/webextension-polyfill)** — one API for Chrome and Firefox
- **[Vitest](https://vitest.dev/)** — unit tests

### 📂 Project structure

```
src/
  manifest.ts            # MV3 manifest (generated into dist/)
  newtab/                # new-tab entry point
  background/index.ts    # service worker (quick save → pending queue)
  store/                 # Zustand + migration + chrome.storage adapter + pending queue
  components/            # Topbar, Canvas, Board, Bookmark, FABs, dialogs, …
  contexts/              # SelectionContext (multi-select state)
  dialogs/DialogHost.tsx # promise-based dialogs
  lib/                   # i18n, theme, host access, fetchMeta, parsers, hotkeys, …
  styles/global.css      # all styles
public/
  _locales/              # UI strings (en, ru)
  theme-init.js          # sets the theme before the first paint
scripts/
  build-firefox.mjs      # turns dist/ into dist-firefox/
```

### 🌍 Translations

UI strings live in `public/_locales/<lang>/messages.json` (the standard WebExtensions format), and by default the browser picks the language from its own UI language, falling back to English. **Settings → General → Language** can override it; the extension's name in browser menus still follows the browser. In code, use `t('key')` from `src/lib/i18n.ts`: keys are typed from the English file, so a typo fails `npm run typecheck`. To add a language, copy `public/_locales/en/` to a new folder named after the locale (for example, `de`), translate the `message` values, then add the language to `LANGUAGES` in `src/lib/i18n.ts` and import its file into `DICTS`. `npm test` checks that every locale has the same keys and placeholders.

### 🤝 Contributing

Pull requests welcome. For bug reports use the **Open Bug Report Form** button in **Settings → Support**, or [open an issue](https://github.com/LeoThe1st/tabvault/issues) directly.

### 📄 License

[GNU GPL v3](LICENSE) — free to use, modify, and redistribute under the same license.

<div align="right"><a href="#-tabvault">↑ back to top</a></div>

---

## 🇷🇺 TabVault (RU)

Организуйте закладки как **drag-and-drop доски** на чистой странице новой вкладки. Несколько страниц, автоматические названия ссылок, корзина с 30-дневным сроком восстановления, массовое выделение, открытие ссылок в инкогнито — всё работает локально, без серверов и трекинга. Работает в Chrome и браузерах на Chromium, а также в Firefox 128+.

### 🆕 Что нового в 2.1.0

- **Firefox работает полноценно.** Быстрое сохранение и кнопка на панели теперь работают и в Firefox, а сохранение там вызывается по `Alt+Shift+B`.
- **Интерфейс на русском и английском.** По умолчанию — на языке браузера, но язык можно выбрать в настройках.
- **Тема «Как в системе».** На выбор светлая, тёмная или как в системе; последняя следует теме ОС и стоит по умолчанию у новых пользователей.
- **Без вспышки при загрузке.** Страница сразу открывается в нужной теме, без мелькания досок по умолчанию и закладок без размытия.
- **Меньше разрешений.** Доступ ко всем сайтам стал необязательным и запрашивается, только когда нужно подтянуть название страницы.
- **Быстрое сохранение ничего не теряет.** Сохранение вкладки при открытом TabVault больше не может затереть другие изменения.

Подробности — в [описании релиза](https://github.com/LeoThe1st/tabvault/releases/tag/v2.1.0).

### ✨ Возможности

| | |
|---|---|
| 🗂️ **Страницы** | Несколько независимых страниц, у каждой своя сетка досок |
| 🎯 **Перетаскивание досок** | Гибкая раскладка на 4 колонки; доски переносятся между колонками |
| 🔗 **Закладки с метаданными** | Название, адрес, описание, иконка — добавляются прямо на доске, название страницы подтягивается само |
| ⌨️ **Быстрое сохранение** | `Ctrl+B` / `Cmd+B` (в Firefox: `Alt+Shift+B`) сохраняет текущую вкладку в Inbox |
| 📥 **Импорт** | Из закладок браузера, из HTML-экспорта закладок или из любого текста/файла со ссылками |
| 🗑️ **Корзина** | Удалённое можно восстановить в течение 30 дней или очистить в любой момент |
| ☑️ **Массовое выделение** | Выберите несколько закладок и перенесите или удалите их разом |
| 🕶️ **Режим инкогнито** | Переключатель: все клики по закладкам открываются в окне инкогнито |
| 🌓 **Темы и приватность** | Светлая, тёмная или как в системе; размытие закладок на лету |
| 🖼️ **Свои обои** | Картинка по ссылке или с компьютера |
| 🌍 **Русский и английский** | Как в браузере или на выбор в настройках |
| ⌨️ **Свои горячие клавиши** | Переназначение сочетаний для поиска, настроек, корзины, новой доски и другого |
| ⚙️ **Настройки вида** | Переключатели анимаций, компактного режима, иконок и описаний |

### 📥 Установка (для пользователей)

В каждом [релизе](https://github.com/LeoThe1st/tabvault/releases/latest) лежат два zip-архива.

#### Chrome / Edge / Brave / Opera / Vivaldi
1. Скачайте `tabvault-chrome-vX.X.X.zip`
2. Распакуйте архив
3. Откройте `chrome://extensions`
4. Включите **Режим разработчика** (переключатель справа вверху)
5. Нажмите **Загрузить распакованное расширение** и выберите распакованную папку

#### Firefox (128+)
1. Скачайте `tabvault-firefox-vX.X.X.zip`
2. Распакуйте архив
3. Откройте `about:debugging#/runtime/this-firefox`
4. Нажмите **Загрузить временное дополнение…** и выберите `manifest.json` в распакованной папке

> Firefox удаляет временные дополнения при перезапуске, поэтому после перезапуска повторите шаг 4.
>
> В Firefox быстрое сохранение — `Alt+Shift+B`, потому что `Ctrl+B` открывает боковую панель закладок. Любое сочетание можно поменять в `about:addons` → ⚙️ → пункт про сочетания клавиш (**Manage Extension Shortcuts**) (Chrome: `chrome://extensions/shortcuts`).

#### 🔐 Разрешения
- `storage`, `unlimitedStorage` — доски хранятся локально в хранилище расширения.
- `bookmarks` — импорт из закладок браузера.
- `tabs` — быстрое сохранение читает адрес и заголовок активной вкладки.
- **Доступ ко всем сайтам — необязательный.** Он нужен только чтобы подтянуть название и описание страницы при добавлении или импорте закладки. TabVault спросит его при первом таком действии, а переключить можно в **Настройки → Основные → Разрешения**. Без него вместо названия будет адрес.

### 🛠️ Сборка из исходников (для разработчиков)

Нужен Node.js 20+.

```bash
git clone https://github.com/LeoThe1st/tabvault.git
cd tabvault
npm install
npm run dev              # Vite dev-сервер с HMR (пишет в dist/)
npm run build            # Chrome-бандл в dist/
npm run build:firefox    # Firefox-бандл в dist-firefox/
npm run typecheck
npm test                 # unit-тесты (Vitest)
```

Затем загрузите папку `dist/` (Chrome) или `dist-firefox/` (Firefox) как распакованное расширение.

CI на каждый push и pull request проверяет типы, запускает тесты, собирает обе версии и прогоняет `addons-linter` от Mozilla. Push тега `v*` собирает оба архива и публикует релиз.

### 🧰 Стек

- **[Vite](https://vitejs.dev/)** + **[@crxjs/vite-plugin](https://github.com/crxjs/chrome-extension-tools)** — MV3-сборка с HMR
- **[React 18](https://react.dev/)** + **[TypeScript](https://www.typescriptlang.org/)**
- **[Zustand](https://github.com/pmndrs/zustand)** + persist-мидлвар поверх `chrome.storage.local`
- **[@dnd-kit](https://dndkit.com/)** — drag-and-drop
- **[webextension-polyfill](https://github.com/mozilla/webextension-polyfill)** — единый API для Chrome и Firefox
- **[Vitest](https://vitest.dev/)** — unit-тесты

### 📂 Структура проекта

```
src/
  manifest.ts            # MV3-манифест (генерируется в dist/)
  newtab/                # точка входа новой вкладки
  background/index.ts    # service worker (быстрое сохранение → очередь)
  store/                 # Zustand + миграция + адаптер chrome.storage + очередь сохранений
  components/            # Topbar, Canvas, Board, Bookmark, FABs, диалоги, …
  contexts/              # SelectionContext (состояние мульти-выделения)
  dialogs/DialogHost.tsx # promise-API диалогов
  lib/                   # i18n, тема, доступ к сайтам, fetchMeta, парсеры, хоткеи, …
  styles/global.css      # все стили
public/
  _locales/              # строки интерфейса (en, ru)
  theme-init.js          # выставляет тему до первой отрисовки
scripts/
  build-firefox.mjs      # делает dist-firefox/ из dist/
```

### 🌍 Переводы

Строки интерфейса лежат в `public/_locales/<язык>/messages.json` (стандартный формат WebExtensions). По умолчанию язык выбирает браузер, по языку своего интерфейса, а если перевода нет — показывает английский. В **Настройки → Основные → Язык** можно выбрать язык вручную; название расширения в меню браузера всё равно останется на языке браузера. В коде используйте `t('key')` из `src/lib/i18n.ts`: ключи типизированы по английскому файлу, так что опечатку поймает `npm run typecheck`. Чтобы добавить язык, скопируйте `public/_locales/en/` в папку с кодом локали (например, `de`), переведите значения `message`, затем добавьте язык в `LANGUAGES` в `src/lib/i18n.ts` и подключите его файл в `DICTS`. `npm test` проверяет, что у всех языков одинаковые ключи и плейсхолдеры.

### 🤝 Вклад

Pull request'ы приветствуются. Для баг-репортов используйте кнопку **Открыть форму баг-репорта** в **Настройки → Поддержка** внутри расширения или [откройте issue](https://github.com/LeoThe1st/tabvault/issues) напрямую.

### 📄 Лицензия

[GNU GPL v3](LICENSE) — можно использовать, изменять и распространять под той же лицензией.

<div align="right"><a href="#-tabvault">↑ наверх</a></div>
