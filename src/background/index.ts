import { uid } from '@/lib/uid';
import { browser } from '@/lib/browser';
import { enqueueSave } from '@/store/pending';

// Воркер не трогает основное состояние: он только ставит вкладку в очередь,
// а новая вкладка TabVault переносит её в Inbox (см. store/pending.ts).

const NON_SAVEABLE = /^(chrome|about|edge|brave|opera|vivaldi|moz-extension|chrome-extension|view-source):/i;

browser.commands.onCommand.addListener(async (command) => {
  if (command !== 'save-current-tab') return;
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url || NON_SAVEABLE.test(tab.url)) return;
  await enqueueSave({
    id: uid(),
    url: tab.url,
    title: tab.title || tab.url,
    favIconUrl: tab.favIconUrl || '',
    createdAt: Date.now()
  });
});

browser.action.onClicked.addListener(() => {
  browser.tabs.create({ url: browser.runtime.getURL('src/newtab/index.html') });
});
