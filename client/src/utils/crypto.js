// Browser-native Web Crypto API (AES-GCM 256-bit) for Privacy-First End-to-End Encrypted Chat Vault

const STORAGE_KEY = 'nyayasetu_e2e_key_jwk';

function toBase64(bytes) {
  let binary = '';
  const arr = new Uint8Array(bytes);
  for (let i = 0; i < arr.byteLength; i += 1) {
    binary += String.fromCharCode(arr[i]);
  }
  return btoa(binary);
}

function fromBase64(str) {
  const binary = atob(str);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function getOrCreateVaultKey() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    const jwk = JSON.parse(saved);
    return crypto.subtle.importKey('jwk', jwk, { name: 'AES-GCM', length: 256 }, true, [
      'encrypt',
      'decrypt',
    ]);
  }

  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, [
    'encrypt',
    'decrypt',
  ]);
  const jwk = await crypto.subtle.exportKey('jwk', key);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(jwk));
  return key;
}

export async function encryptChatPayload(payloadObj) {
  const key = await getOrCreateVaultKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(JSON.stringify(payloadObj));
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);

  return {
    ciphertext: toBase64(encrypted),
    iv: toBase64(iv),
  };
}

export async function decryptChatPayload(ciphertext, iv) {
  const key = await getOrCreateVaultKey();
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: fromBase64(iv) },
    key,
    fromBase64(ciphertext)
  );
  return JSON.parse(new TextDecoder().decode(decrypted));
}
