export const secretWord = 'holocron';

type Key = Pick<KeyboardEvent, 'key' | 'code' | 'ctrlKey' | 'shiftKey' | 'altKey' | 'metaKey'>;

export const isShortcut = ({ code, ctrlKey, shiftKey, altKey, metaKey }: Key) =>
  code === 'KeyK' && ctrlKey && shiftKey && !altKey && !metaKey;

// Returns what has been typed of late, or the same text for a key that types nothing.
export const typed = (before: string, { key, ctrlKey, altKey, metaKey }: Key) =>
  key.length === 1 && !ctrlKey && !altKey && !metaKey
    ? (before + key.toLowerCase()).slice(-secretWord.length)
    : before;
