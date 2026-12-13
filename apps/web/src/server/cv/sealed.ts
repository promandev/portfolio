import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

// A sealed file is 12 bytes of nonce, the 16-byte tag and the body, encrypted with AES-256-GCM.
// scripts/seal-cv.mjs writes the same layout.
const nonceLength = 12;
const tagLength = 16;

export const sealFile = (plain: Uint8Array, key: Uint8Array) => {
  const nonce = randomBytes(nonceLength);
  const cipher = createCipheriv('aes-256-gcm', key, nonce);
  const body = Buffer.concat([cipher.update(plain), cipher.final()]);
  return Buffer.concat([nonce, cipher.getAuthTag(), body]);
};

// Throws if the key is not the one that sealed it or a single byte changed.
export const openSealedFile = (sealed: Uint8Array, key: Uint8Array) => {
  const bytes = Buffer.from(sealed);
  const decipher = createDecipheriv('aes-256-gcm', key, bytes.subarray(0, nonceLength));
  decipher.setAuthTag(bytes.subarray(nonceLength, nonceLength + tagLength));
  return Buffer.concat([
    decipher.update(bytes.subarray(nonceLength + tagLength)),
    decipher.final(),
  ]);
};
