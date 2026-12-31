import {log} from './core.js';
export const App = {addListener: (e, f) => { (window.__listeners ??= {})[e] = f; }, minimizeApp: async () => log('App.minimizeApp'), getInfo: async () => ({version: '1.0', build: '1', id: 'io.github.jeeturepo.mynu', name: "Mynu's Garden"})};
