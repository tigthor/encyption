#!/usr/bin/env node

// Simple demo script to show how the package works
// Run with: node demo.js (after building the package)

import { quickEncrypt, quickDecrypt, EncryptionManager, initializeEncryption, encrypt, decrypt } from './dist/index.esm.js';

console.log('🔐 Encyption Utils Demo\n');

// Demo 1: Quick encrypt/decrypt
console.log('=== Quick Encrypt/Decrypt ===');
const message = 'Hello, Secret World!';
const password = 'my-super-secret-password';

console.log('Original message:', message);

const encrypted = quickEncrypt(message, password);
console.log('Encrypted:', encrypted.substring(0, 50) + '...');

const decrypted = quickDecrypt(encrypted, password);
console.log('Decrypted:', decrypted);
console.log('Match:', message === decrypted ? '✅' : '❌');

// Demo 2: EncryptionManager with configuration
console.log('\n=== EncryptionManager ===');
const crypto = new EncryptionManager({
  secretKey: 'my-app-secret-key-12345',
  defaultOptions: {
    iterations: 10000,
    keySize: 256,
  },
});

const sensitiveData = {
  userID: 12345,
  email: 'user@example.com',
  preferences: {
    theme: 'dark',
    notifications: true,
  },
};

console.log('Original data:', JSON.stringify(sensitiveData, null, 2));

const encryptedData = crypto.encryptSimple(JSON.stringify(sensitiveData));
console.log('Encrypted data:', encryptedData.substring(0, 50) + '...');

const decryptedData = crypto.decryptSimple(encryptedData);
const parsedData = JSON.parse(decryptedData);
console.log('Decrypted data:', JSON.stringify(parsedData, null, 2));

// Demo 3: Global instance
console.log('\n=== Global Instance ===');
initializeEncryption({ secretKey: 'global-app-secret' });

const globalMessage = 'This uses the global instance!';
console.log('Original:', globalMessage);

const globalEncrypted = encrypt(globalMessage);
console.log('Encrypted:', globalEncrypted.substring(0, 40) + '...');

const globalDecrypted = decrypt(globalEncrypted);
console.log('Decrypted:', globalDecrypted);
console.log('Match:', globalMessage === globalDecrypted ? '✅' : '❌');

console.log('\n✨ Demo completed successfully!');
