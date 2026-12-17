/** Минимальная in-memory подделка browser.storage.local для тестов. */
export function createFakeBrowser() {
  const data: Record<string, unknown> = {};
  const listeners = new Set<(c: Record<string, { newValue?: unknown; oldValue?: unknown }>, a: string) => void>();
  const emit = (changes: Record<string, { newValue?: unknown; oldValue?: unknown }>) => {
    for (const l of listeners) l(changes, 'local');
  };
  const local = {
    async get(keys: string | string[] | null) {
      if (keys === null) return structuredClone(data);
      const list = Array.isArray(keys) ? keys : [keys];
      const out: Record<string, unknown> = {};
      for (const k of list) if (k in data) out[k] = structuredClone(data[k]);
      return out;
    },
    async set(items: Record<string, unknown>) {
      const changes: Record<string, { newValue?: unknown; oldValue?: unknown }> = {};
      for (const [k, v] of Object.entries(items)) {
        changes[k] = { oldValue: data[k], newValue: structuredClone(v) };
        data[k] = structuredClone(v);
      }
      emit(changes);
    },
    async remove(keys: string | string[]) {
      const changes: Record<string, { newValue?: unknown; oldValue?: unknown }> = {};
      for (const k of Array.isArray(keys) ? keys : [keys]) {
        if (k in data) {
          changes[k] = { oldValue: data[k] };
          delete data[k];
        }
      }
      emit(changes);
    }
  };
  return {
    data,
    browser: {
      runtime: { id: 'test' },
      storage: {
        local,
        onChanged: {
          addListener: (l: Parameters<typeof listeners.add>[0]) => listeners.add(l),
          removeListener: (l: Parameters<typeof listeners.add>[0]) => listeners.delete(l)
        }
      }
    }
  };
}
