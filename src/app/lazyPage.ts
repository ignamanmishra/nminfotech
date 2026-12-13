import { ComponentType, lazy } from 'react';

const RELOAD_KEY = 'riavra_chunk_reload';

/** Loads a screen on first use. After a new deploy the old file is gone, so reload once to get the new one. */
export function lazyPage<M extends Record<string, unknown>, K extends keyof M & string>(load: () => Promise<M>, name: K) {
  return lazy(async () => {
    try {
      const mod = await load();
      sessionStorage.removeItem(RELOAD_KEY);
      return { default: mod[name] as ComponentType<any> };
    } catch (error) {
      if (!sessionStorage.getItem(RELOAD_KEY)) {
        sessionStorage.setItem(RELOAD_KEY, '1');
        window.location.reload();
      }
      throw error;
    }
  });
}
