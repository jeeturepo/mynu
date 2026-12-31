import {log} from './core.js';
export const App = {addListener: (e, f) => { (window.__listeners ??= {})[e] = f; }, minimizeApp: async () => log('App.minimizeApp')};
