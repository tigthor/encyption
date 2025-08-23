import CryptoJS from 'crypto-js';

/**
 * Generate a random key of specified length
 */
export function generateRandomKey(length: number = 32): string {
  return CryptoJS.lib.WordArray.random(length).toString();
}

/**
 * Generate a random salt
 */
export function generateSalt(length: number = 16): string {
  return CryptoJS.lib.WordArray.random(length).toString();
}

/**
 * Generate a random IV (Initialization Vector)
 */
export function generateIV(length: number = 16): string {
  return CryptoJS.lib.WordArray.random(length).toString();
}

/**
 * Derive a key from a password using PBKDF2
 */
export function deriveKeyFromPassword(
  password: string,
  salt: string,
  iterations: number = 10000,
  keySize: number = 256
): CryptoJS.lib.WordArray {
  return CryptoJS.PBKDF2(password, salt, {
    keySize: keySize / 32,
    iterations,
  });
}

/**
 * Hash a string using SHA256
 */
export function hashString(input: string): string {
  return CryptoJS.SHA256(input).toString();
}

/**
 * Generate HMAC signature
 */
export function generateHMAC(message: string, key: string): string {
  return CryptoJS.HmacSHA256(message, key).toString();
}

/**
 * Verify HMAC signature
 */
export function verifyHMAC(message: string, key: string, signature: string): boolean {
  const computedSignature = generateHMAC(message, key);
  return computedSignature === signature;
}
