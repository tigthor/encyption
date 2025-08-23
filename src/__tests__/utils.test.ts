import { 
  generateRandomKey, 
  generateSalt, 
  generateIV, 
  hashString, 
  generateHMAC, 
  verifyHMAC 
} from '../utils';

describe('Utility functions', () => {
  describe('Key generation', () => {
    test('should generate random keys of different lengths', () => {
      const key16 = generateRandomKey(16);
      const key32 = generateRandomKey(32);
      const key64 = generateRandomKey(64);

      expect(key16.length).toBeGreaterThan(0);
      expect(key32.length).toBeGreaterThan(0);
      expect(key64.length).toBeGreaterThan(0);
      
      // Each should be unique
      expect(key16).not.toBe(key32);
      expect(key32).not.toBe(key64);
    });

    test('should generate unique salts', () => {
      const salt1 = generateSalt();
      const salt2 = generateSalt();
      
      expect(salt1).not.toBe(salt2);
      expect(salt1.length).toBeGreaterThan(0);
      expect(salt2.length).toBeGreaterThan(0);
    });

    test('should generate unique IVs', () => {
      const iv1 = generateIV();
      const iv2 = generateIV();
      
      expect(iv1).not.toBe(iv2);
      expect(iv1.length).toBeGreaterThan(0);
      expect(iv2.length).toBeGreaterThan(0);
    });
  });

  describe('Hashing', () => {
    test('should hash strings consistently', () => {
      const input = 'test string';
      const hash1 = hashString(input);
      const hash2 = hashString(input);
      
      expect(hash1).toBe(hash2);
      expect(hash1.length).toBeGreaterThan(0);
    });

    test('should produce different hashes for different inputs', () => {
      const hash1 = hashString('input1');
      const hash2 = hashString('input2');
      
      expect(hash1).not.toBe(hash2);
    });
  });

  describe('HMAC', () => {
    test('should generate and verify HMAC correctly', () => {
      const message = 'test message';
      const key = 'secret-key';
      
      const signature = generateHMAC(message, key);
      expect(signature.length).toBeGreaterThan(0);
      
      const isValid = verifyHMAC(message, key, signature);
      expect(isValid).toBe(true);
    });

    test('should reject invalid HMAC', () => {
      const message = 'test message';
      const key = 'secret-key';
      const wrongKey = 'wrong-key';
      
      const signature = generateHMAC(message, key);
      const isValid = verifyHMAC(message, wrongKey, signature);
      
      expect(isValid).toBe(false);
    });

    test('should reject tampered message', () => {
      const message = 'test message';
      const tamperedMessage = 'tampered message';
      const key = 'secret-key';
      
      const signature = generateHMAC(message, key);
      const isValid = verifyHMAC(tamperedMessage, key, signature);
      
      expect(isValid).toBe(false);
    });
  });
});
