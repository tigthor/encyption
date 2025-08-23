import { EncryptionManager, quickEncrypt, quickDecrypt, initializeEncryption } from '../src';

// Example 1: Basic quick encryption
console.log('=== Basic Quick Encryption ===');
const message = 'Hello, World!';
const password = 'my-secret-password';

const encrypted = quickEncrypt(message, password);
console.log('Encrypted:', encrypted);

const decrypted = quickDecrypt(encrypted, password);
console.log('Decrypted:', decrypted);
console.log('Match:', message === decrypted);

// Example 2: Using EncryptionManager
console.log('\n=== EncryptionManager Example ===');
const crypto = new EncryptionManager({
  secretKey: 'your-app-secret-key-123',
  defaultOptions: {
    iterations: 10000,
    keySize: 256,
  },
});

const sensitiveData = { 
  userId: 12345, 
  email: 'user@example.com',
  creditCard: '4111-1111-1111-1111'
};

// Encrypt complex data
const jsonString = JSON.stringify(sensitiveData);
const encryptedData = crypto.encryptSimple(jsonString);
console.log('Encrypted JSON:', encryptedData.substring(0, 50) + '...');

// Decrypt and parse
const decryptedJson = crypto.decryptSimple(encryptedData);
const parsedData = JSON.parse(decryptedJson);
console.log('Decrypted data:', parsedData);

// Example 3: Global instance pattern
console.log('\n=== Global Instance Example ===');
initializeEncryption({ secretKey: 'global-secret-key' });

// Now you can use encrypt/decrypt anywhere in your app
import { encrypt, decrypt } from '../src';

const globalEncrypted = encrypt('Global message');
console.log('Global encrypted:', globalEncrypted.substring(0, 30) + '...');

const globalDecrypted = decrypt(globalEncrypted);
console.log('Global decrypted:', globalDecrypted);

// Example 4: Advanced usage with custom options
console.log('\n=== Advanced Usage ===');
const advancedCrypto = new EncryptionManager();

const result = advancedCrypto.encrypt(
  'Advanced encryption test', 
  'custom-password',
  { iterations: 5000, keySize: 128 }
);

console.log('Advanced result:', {
  encrypted: result.encrypted.substring(0, 20) + '...',
  salt: result.salt,
  iv: result.iv,
});

const advancedDecrypted = advancedCrypto.decrypt(result, 'custom-password');
console.log('Advanced decrypted:', advancedDecrypted);
