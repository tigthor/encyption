import { EncryptionManager } from './encryption';
import { CryptoConfig } from './types';

/**
 * Create a new encryption manager instance
 */
export function createEncryption(config?: CryptoConfig): EncryptionManager {
  return new EncryptionManager(config);
}

/**
 * Quick encryption function for simple use cases
 */
export function quickEncrypt(plaintext: string, password: string): string {
  const manager = new EncryptionManager();
  const result = manager.encrypt(plaintext, password);
  return `${result.salt}:${result.iv}:${result.encrypted}`;
}

/**
 * Quick decryption function for simple use cases
 */
export function quickDecrypt(encryptedString: string, password: string): string {
  const manager = new EncryptionManager();
  const parts = encryptedString.split(':');
  
  if (parts.length !== 3) {
    throw new Error('Invalid encrypted string format');
  }

  const [salt, iv, encrypted] = parts;
  return manager.decrypt({ encrypted, salt, iv }, password);
}

/**
 * Global encryption instance for convenience
 */
let globalInstance: EncryptionManager | null = null;

/**
 * Initialize global encryption instance
 */
export function initializeEncryption(config: CryptoConfig): EncryptionManager {
  globalInstance = new EncryptionManager(config);
  return globalInstance;
}

/**
 * Get global encryption instance
 */
export function getEncryption(): EncryptionManager {
  if (!globalInstance) {
    throw new Error('Encryption not initialized. Call initializeEncryption() first.');
  }
  return globalInstance;
}

/**
 * Encrypt using global instance
 */
export function encrypt(plaintext: string): string {
  return getEncryption().encryptSimple(plaintext);
}

/**
 * Decrypt using global instance
 */
export function decrypt(encryptedString: string): string {
  return getEncryption().decryptSimple(encryptedString);
}
