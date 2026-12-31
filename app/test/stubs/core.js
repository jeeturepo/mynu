// Test stand-in for @capacitor/core: the platform comes from window.__platform (android by default).
export const Capacitor = {getPlatform: () => window.__platform || 'android', isNativePlatform: () => true};
export const log = (name, args) => (window.__calls ??= []).push([name, args]);
