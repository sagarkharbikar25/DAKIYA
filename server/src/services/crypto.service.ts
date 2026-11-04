import crypto from 'node:crypto';
import fs from 'node:fs';
import { SECRET_FILE } from '../config';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12; // 96 bits for GCM
const TAG_LENGTH = 16; // 128 bits auth tag

let cachedKey: Buffer | null = null;

function getEncryptionKey(): Buffer {
  if (cachedKey) {
    return cachedKey;
  }

  if (fs.existsSync(SECRET_FILE)) {
    const raw = fs.readFileSync(SECRET_FILE);
    if (raw.length === 32) {
      cachedKey = raw;
      return cachedKey;
    }
  }

  // Generate new 32-byte (256-bit) cryptographically secure random key
  const newKey = crypto.randomBytes(32);
  fs.writeFileSync(SECRET_FILE, newKey, { mode: 0o600 });
  cachedKey = newKey;
  return cachedKey;
}

/**
 * Encrypts a plaintext string into a Buffer containing [IV (12B) + AuthTag (16B) + Ciphertext].
 */
export function encryptToken(plainText: string): Buffer {
  const key = getEncryptionKey();
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([cipher.update(plainText, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();

  return Buffer.concat([iv, tag, encrypted]);
}

/**
 * Decrypts a Buffer containing [IV (12B) + AuthTag (16B) + Ciphertext] back to a plaintext string.
 */
export function decryptToken(encryptedBuffer: Buffer): string {
  if (encryptedBuffer.length < IV_LENGTH + TAG_LENGTH) {
    throw new Error('Invalid encrypted buffer length');
  }

  const key = getEncryptionKey();
  const iv = encryptedBuffer.subarray(0, IV_LENGTH);
  const tag = encryptedBuffer.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH);
  const ciphertext = encryptedBuffer.subarray(IV_LENGTH + TAG_LENGTH);

  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);

  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  return decrypted.toString('utf8');
}

