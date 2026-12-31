import {log} from './core.js';
const store = () => (window.__prefs ??= JSON.parse(sessionStorage.getItem('__prefs') || '{}'));
const keep = () => sessionStorage.setItem('__prefs', JSON.stringify(store()));
export const Preferences = {
  get: async ({key}) => ({value: store()[key] ?? null}),
  set: async ({key, value}) => { log('Preferences.set', key); store()[key] = value; keep(); },
  remove: async ({key}) => { delete store()[key]; keep(); },
};
