import {log} from './core.js';
export const Share = {share: async o => { log('Share.share', o); if (window.__shareCancel) throw new Error('Share canceled'); return {}; }};
