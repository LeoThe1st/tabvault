import { vi } from 'vitest';

// webextension-polyfill бросает исключение вне расширения. По умолчанию тесты
// работают как обычная страница; тесты, которым нужен storage, подменяют
// '@/lib/browser' своим vi.mock (он имеет приоритет).
vi.mock('@/lib/browser', () => ({ browser: {}, isExtension: false }));
