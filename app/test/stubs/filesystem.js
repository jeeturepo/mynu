import {log} from './core.js';
export const Directory = {Cache: 'CACHE'}, Encoding = {UTF8: 'utf8'};
export const Filesystem = {writeFile: async o => { log('Filesystem.writeFile', o); return {uri: 'file:///cache/' + o.path}; }};
