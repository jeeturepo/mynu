import {log} from './core.js';
// Like Android's engine: one list sorted by name, with online voices next to the phone's own
const voices = [
  {name: 'en-in-x-a-network', lang: 'en-IN', localService: false, default: false, voiceURI: 'en-in-x-a-network'},
  {name: 'en-in-x-b-local', lang: 'en-IN', localService: true, default: true, voiceURI: 'en-in-x-b-local'},
  {name: 'hi-in-x-a-network', lang: 'hi-IN', localService: false, default: false, voiceURI: 'hi-in-x-a-network'},
  {name: 'hi-in-x-b-local', lang: 'hi-IN', localService: true, default: false, voiceURI: 'hi-in-x-b-local'},
  {name: 'ta-in-x-a-network', lang: 'ta-IN', localService: false, default: false, voiceURI: 'ta-in-x-a-network'},
];
window.__ttsVoices = voices;
export const TextToSpeech = {
  getSupportedVoices: async () => ({voices: voices.slice()}),
  speak: o => { log('TTS.speak', o); return new Promise(r => setTimeout(r, 30)); },
  stop: async () => log('TTS.stop'),
};
