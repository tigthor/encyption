import { EncryptionManager, quickEncrypt, quickDecrypt } from '../index';

describe('EncryptionManager', () => {
  let encryptionManager: EncryptionManager;

  beforeEach(() => {
    encryptionManager = new EncryptionManager({
      secretKey: 'test-secret-key-123',
    });
  });

  describe('Basic encryption/decryption', () => {
    test('should encrypt and decrypt a simple string', () => {
      const plaintext = 'Hello, World!';
      const password = 'test-password';

      const encrypted = encryptionManager.encrypt(plaintext, password);
      expect(encrypted.encrypted).toBeDefined();
      expect(encrypted.salt).toBeDefined();
      expect(encrypted.iv).toBeDefined();

      const decrypted = encryptionManager.decrypt(encrypted, password);
      expect(decrypted).toBe(plaintext);
    });

    test('should encrypt and decrypt using default secret key', () => {
      const plaintext = 'Secret message';

      const encryptedString = encryptionManager.encryptSimple(plaintext);
      expect(encryptedString).toContain(':'); // Should contain salt:iv:encrypted format

      const decrypted = encryptionManager.decryptSimple(encryptedString);
      expect(decrypted).toBe(plaintext);
    });

    test('should handle empty strings', () => {
      const plaintext = '';
      const password = 'test-password';

      const encrypted = encryptionManager.encrypt(plaintext, password);
      const decrypted = encryptionManager.decrypt(encrypted, password);
      
      expect(decrypted).toBe(plaintext);
    });

    test('should handle unicode characters', () => {
      const plaintext = '🔐 Unicode test: 你好世界 🌍';
      const password = 'test-password';

      const encrypted = encryptionManager.encrypt(plaintext, password);
      const decrypted = encryptionManager.decrypt(encrypted, password);
      
      expect(decrypted).toBe(plaintext);
    });
  });

  describe('Error handling', () => {
    test('should throw error when no key provided', () => {
      const manager = new EncryptionManager();
      
      expect(() => {
        manager.encrypt('test', '');
      }).toThrow('No encryption key provided');
    });

    test('should throw error when decrypting with wrong password', () => {
      const plaintext = 'Secret message';
      const correctPassword = 'correct-password';
      const wrongPassword = 'wrong-password';

      const encrypted = encryptionManager.encrypt(plaintext, correctPassword);
      
      expect(() => {
        encryptionManager.decrypt(encrypted, wrongPassword);
      }).toThrow();
    });

    test('should throw error for invalid encrypted string format', () => {
      expect(() => {
        encryptionManager.decryptSimple('invalid-format');
      }).toThrow('Invalid encrypted string format');
    });
  });

  describe('Configuration', () => {
    test('should use custom options', () => {
      const customManager = new EncryptionManager({
        secretKey: 'custom-key',
        defaultOptions: {
          iterations: 5000,
          keySize: 128,
        },
      });

      const plaintext = 'Test with custom options';
      const encrypted = customManager.encryptSimple(plaintext);
      const decrypted = customManager.decryptSimple(encrypted);
      
      expect(decrypted).toBe(plaintext);
    });

    test('should allow key updates', () => {
      const plaintext = 'Test message';
      const newKey = 'new-secret-key';

      encryptionManager.setSecretKey(newKey);
      
      const encrypted = encryptionManager.encryptSimple(plaintext);
      const decrypted = encryptionManager.decryptSimple(encrypted);
      
      expect(decrypted).toBe(plaintext);
    });
  });
});

describe('Quick functions', () => {
  test('quickEncrypt and quickDecrypt should work', () => {
    const plaintext = 'Quick test message';
    const password = 'quick-password';

    const encrypted = quickEncrypt(plaintext, password);
    expect(encrypted).toContain(':');

    const decrypted = quickDecrypt(encrypted, password);
    expect(decrypted).toBe(plaintext);
  });

  test('should handle long text', () => {
    const plaintext = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. '.repeat(100);
    const password = 'test-password';

    const encrypted = quickEncrypt(plaintext, password);
    const decrypted = quickDecrypt(encrypted, password);
    
    expect(decrypted).toBe(plaintext);
  });
});
