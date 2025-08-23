import CryptoJS from 'crypto-js';
import { 
  EncryptionOptions, 
  EncryptionResult, 
  DecryptionOptions, 
  CryptoConfig 
} from './types';
import { generateSalt, generateIV, deriveKeyFromPassword } from './utils';

/**
 * Main encryption/decryption class
 */
export class EncryptionManager {
  private config: CryptoConfig;
  private defaultOptions: Required<EncryptionOptions>;

  constructor(config: CryptoConfig = {}) {
    this.config = config;
    this.defaultOptions = {
      algorithm: 'AES',
      keySize: 256,
      iterations: 10000,
    };

    if (config.defaultOptions) {
      this.defaultOptions = { ...this.defaultOptions, ...config.defaultOptions };
    }
  }

  /**
   * Encrypt a string using AES encryption
   */
  encrypt(
    plaintext: string, 
    password?: string, 
    options?: EncryptionOptions
  ): EncryptionResult {
    const opts = { ...this.defaultOptions, ...options };
    const key = password || this.config.secretKey;

    if (!key) {
      throw new Error('No encryption key provided. Please provide a password or set a secretKey in config.');
    }

    try {
      const salt = generateSalt();
      const iv = generateIV();
      
      // Derive key from password
      const derivedKey = deriveKeyFromPassword(key, salt, opts.iterations, opts.keySize);
      
      // Handle empty strings by adding a special marker
      const textToEncrypt = plaintext === '' ? '__EMPTY_STRING__' : plaintext;
      
      // Encrypt the plaintext
      const encrypted = CryptoJS.AES.encrypt(textToEncrypt, derivedKey, {
        iv: CryptoJS.enc.Hex.parse(iv),
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      });

      return {
        encrypted: encrypted.toString(),
        salt,
        iv,
      };
    } catch (error) {
      throw new Error(`Encryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Decrypt a string using AES decryption
   */
  decrypt(
    encryptedData: string | EncryptionResult,
    password?: string,
    options?: DecryptionOptions
  ): string {
    const opts = { ...this.defaultOptions, ...options };
    const key = password || this.config.secretKey;

    if (!key) {
      throw new Error('No decryption key provided. Please provide a password or set a secretKey in config.');
    }

    try {
      let encrypted: string;
      let salt: string;
      let iv: string;

      if (typeof encryptedData === 'string') {
        // Assume it's a simple encrypted string without salt/iv
        encrypted = encryptedData;
        salt = '';
        iv = '';
      } else {
        encrypted = encryptedData.encrypted;
        salt = encryptedData.salt || '';
        iv = encryptedData.iv || '';
      }

      let derivedKey: CryptoJS.lib.WordArray;

      if (salt) {
        // Derive key from password using stored salt
        derivedKey = deriveKeyFromPassword(key, salt, opts.iterations, opts.keySize);
      } else {
        // Use key directly (for backward compatibility)
        derivedKey = CryptoJS.enc.Utf8.parse(key);
      }

      // Decrypt the data
      const decryptedBytes = CryptoJS.AES.decrypt(encrypted, derivedKey, {
        iv: iv ? CryptoJS.enc.Hex.parse(iv) : undefined,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      });

      if (decryptedBytes.sigBytes <= 0) {
        throw new Error('Failed to decrypt data. Invalid key or corrupted data.');
      }

      const decrypted = decryptedBytes.toString(CryptoJS.enc.Utf8);
      
      // If decryption with wrong key, it often results in empty string or invalid UTF-8
      if (!decrypted && decryptedBytes.sigBytes > 0) {
        throw new Error('Failed to decrypt data. Invalid key or corrupted data.');
      }

      // Additional validation: check if we got the special marker OR reasonable text
      if (decrypted !== '__EMPTY_STRING__' && decrypted.length > 0) {
        // Basic validation that we got reasonable text (not random bytes)
        try {
          // If it contains null bytes or other control characters, it's likely corrupted
          if (decrypted.includes('\x00') || /[\x00-\x08\x0E-\x1F\x7F]/.test(decrypted.slice(0, Math.min(50, decrypted.length)))) {
            throw new Error('Invalid decryption result');
          }
        } catch {
          throw new Error('Failed to decrypt data. Invalid key or corrupted data.');
        }
      }

      // Handle empty string marker
      return decrypted === '__EMPTY_STRING__' ? '' : decrypted;
    } catch (error) {
      throw new Error(`Decryption failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Encrypt data with a simple API (uses default key)
   */
  encryptSimple(plaintext: string): string {
    if (!this.config.secretKey) {
      throw new Error('No secret key configured. Use setSecretKey() or provide key in constructor.');
    }

    const result = this.encrypt(plaintext);
    
    // Return a combined string format for simple usage
    return `${result.salt}:${result.iv}:${result.encrypted}`;
  }

  /**
   * Decrypt data with a simple API (uses default key)
   */
  decryptSimple(encryptedString: string): string {
    if (!this.config.secretKey) {
      throw new Error('No secret key configured. Use setSecretKey() or provide key in constructor.');
    }

    const parts = encryptedString.split(':');
    if (parts.length !== 3) {
      throw new Error('Invalid encrypted string format. Expected format: salt:iv:encrypted');
    }

    const [salt, iv, encrypted] = parts;
    
    return this.decrypt({
      encrypted,
      salt,
      iv,
    });
  }

  /**
   * Set or update the secret key
   */
  setSecretKey(key: string): void {
    this.config.secretKey = key;
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<CryptoConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }
}
