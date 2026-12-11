export const BOOT_STORAGE_KEY = 'portfolio:boot';
export const BOOT_ELEMENT_ID = 'boot-sequence';

// Runs while the page is still parsing, so a visitor who already saw the sequence gets no flash of it.
export const bootSkipScript = `try{if(sessionStorage.getItem('${BOOT_STORAGE_KEY}'))document.getElementById('${BOOT_ELEMENT_ID}').hidden=true}catch{}`;

export const takeBootTurn = () => {
  try {
    const seen = sessionStorage.getItem(BOOT_STORAGE_KEY) !== null;
    sessionStorage.setItem(BOOT_STORAGE_KEY, '1');
    return seen;
  } catch {
    return false;
  }
};
