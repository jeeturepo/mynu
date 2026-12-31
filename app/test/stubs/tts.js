import {log} from './core.js';
const voices = [{name: 'English India', lang: 'en-IN', localService: true, default: true, voiceURI: 'en'}, {name: 'Hindi India', lang: 'hi-IN', localService: true, default: false, voiceURI: 'hi'}, {name: 'Tamil online', lang: 'ta-IN', localService: false, default: false, voiceURI: 'ta'}];
export const TextToSpeech = {
  getSupportedVoices: async () => ({voices}),
  speak: o => { log('TTS.speak', o); return new Promise(r => setTimeout(r, 30)); },
  stop: async () => log('TTS.stop'),
};
