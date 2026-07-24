/**
 * crypto.js — End-to-end encryption for love letters
 * Uses Web Crypto API with AES-GCM 256-bit encryption.
 * The key never leaves the client — stored only in URL fragment.
 */

const ALGO = 'AES-GCM';
const KEY_LENGTH = 256;
const IV_LENGTH = 12;

/**
 * Generate a random AES-256 key and export as base64url
 */
export async function generateKey() {
  const key = await crypto.subtle.generateKey(
    { name: ALGO, length: KEY_LENGTH },
    true,
    ['encrypt', 'decrypt']
  );
  const raw = await crypto.subtle.exportKey('raw', key);
  return arrayBufferToBase64Url(raw);
}

/**
 * Encrypt plaintext with a base64url-encoded key
 * Returns base64url-encoded ciphertext (IV prepended)
 */
export async function encrypt(plaintext, keyBase64Url) {
  const keyBuffer = base64UrlToArrayBuffer(keyBase64Url);
  const key = await crypto.subtle.importKey(
    'raw',
    keyBuffer,
    { name: ALGO },
    false,
    ['encrypt']
  );

  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const encoded = new TextEncoder().encode(plaintext);

  const ciphertext = await crypto.subtle.encrypt(
    { name: ALGO, iv },
    key,
    encoded
  );

  // Prepend IV to ciphertext
  const combined = new Uint8Array(iv.length + ciphertext.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(ciphertext), iv.length);

  return arrayBufferToBase64Url(combined.buffer);
}

/**
 * Decrypt base64url ciphertext (with prepended IV) using base64url key
 */
export async function decrypt(ciphertextBase64Url, keyBase64Url) {
  const keyBuffer = base64UrlToArrayBuffer(keyBase64Url);
  const key = await crypto.subtle.importKey(
    'raw',
    keyBuffer,
    { name: ALGO },
    false,
    ['decrypt']
  );

  const combined = new Uint8Array(base64UrlToArrayBuffer(ciphertextBase64Url));
  const iv = combined.slice(0, IV_LENGTH);
  const ciphertext = combined.slice(IV_LENGTH);

  const decrypted = await crypto.subtle.decrypt(
    { name: ALGO, iv },
    key,
    ciphertext
  );

  return new TextDecoder().decode(decrypted);
}

/* ── Helpers ── */

function arrayBufferToBase64Url(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToArrayBuffer(base64Url) {
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '=='.slice(0, (4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}
