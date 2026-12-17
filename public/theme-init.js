// Выставляет тему до первой отрисовки новой вкладки, чтобы не было вспышки.
// Запускается в <head>, когда <body> ещё нет, поэтому тема ставится на <html>.
// Настройки в chrome.storage читаются асинхронно, поэтому выбор темы
// дублируется в синхронный localStorage (см. src/lib/theme.ts).
// Обычный скрипт, а не модуль: он должен блокировать отрисовку. Inline-скрипты
// MV3 запрещает, поэтому это отдельный файл.
(function () {
  var pref = null;
  try {
    pref = localStorage.getItem('tabvault:theme');
  } catch (e) {}
  if (pref !== 'dark' && pref !== 'light') {
    // 'system' или ещё не сохранено (новый пользователь — тоже 'system').
    var dark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    pref = dark ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = pref;
})();
