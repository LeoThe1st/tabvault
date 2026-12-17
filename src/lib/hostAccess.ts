import { browser, isExtension } from './browser';

/**
 * Доступ ко всем сайтам нужен только для одного: загрузить страницу и достать
 * <title>/description (fetchMeta). Поэтому он объявлен как
 * optional_host_permissions и запрашивается при первой такой операции.
 * Без доступа fetchTitleAndDesc просто вернёт домен вместо заголовка.
 */
const ALL_SITES = { origins: ['<all_urls>'] };

let granted: boolean | null = null;
let declinedThisSession = false;

if (isExtension && browser.permissions) {
  void browser.permissions.contains(ALL_SITES).then((v) => {
    granted = v;
  });
  browser.permissions.onAdded?.addListener(() => {
    void refresh();
  });
  browser.permissions.onRemoved?.addListener(() => {
    void refresh();
  });
}

async function refresh(): Promise<boolean> {
  granted = await browser.permissions.contains(ALL_SITES);
  return granted;
}

export async function hasHostAccess(): Promise<boolean> {
  if (!isExtension || !browser.permissions) return true;
  return refresh();
}

/**
 * Просит доступ, если его ещё нет. Вызывать ПЕРВЫМ делом в обработчике
 * клика/нажатия: Firefox принимает permissions.request только пока жив
 * user gesture, поэтому до него не должно быть других await.
 * Если пользователь отказал, в этой сессии больше не спрашиваем
 * (кроме явного запроса из настроек: force = true).
 */
export async function ensureHostAccess(force = false): Promise<boolean> {
  if (!isExtension || !browser.permissions) return true;
  if (granted) return true;
  if (declinedThisSession && !force) return false;
  try {
    granted = await browser.permissions.request(ALL_SITES);
  } catch {
    granted = false;
  }
  if (!granted) declinedThisSession = true;
  return granted;
}

export async function revokeHostAccess(): Promise<void> {
  if (!isExtension || !browser.permissions) return;
  await browser.permissions.remove(ALL_SITES);
  granted = false;
}
