const STORAGE_KEY = 'portfolio:sound';
const listeners = new Set<() => void>();
let preference: boolean | undefined;

const storedPreference = () => {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    return false;
  }
};

export const getSoundPreference = () => {
  preference ??= storedPreference();
  return preference;
};

export const setSoundPreference = (enabled: boolean) => {
  preference = enabled;
  try {
    sessionStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
  } catch {
    // Without storage the choice lasts until the page is reloaded.
  }
  for (const notify of listeners) notify();
};

export const subscribeSoundPreference = (notify: () => void) => {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
};
