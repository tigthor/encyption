# Quick Start Guide

## Installation

```bash
npm install @tigthor/encyption-utils
# or
pnpm add @tigthor/encyption-utils
# or  
yarn add @tigthor/encyption-utils
```

## 5-Minute Setup

### 1. Backend API (Express/Node.js)

```typescript
import express from 'express';
import { EncryptionManager } from '@tigthor/encyption-utils';

const app = express();
const crypto = new EncryptionManager({ 
  secretKey: process.env.ENCRYPTION_KEY 
});

// Encrypt data before storing in database
app.post('/api/users', (req, res) => {
  const userData = req.body;
  const encrypted = crypto.encryptSimple(JSON.stringify(userData));
  
  // Save 'encrypted' to database instead of raw data
  saveToDatabase({ ...userData, sensitiveData: encrypted });
  res.json({ success: true });
});

// Decrypt data when retrieving
app.get('/api/users/:id', (req, res) => {
  const user = getFromDatabase(req.params.id);
  const decrypted = JSON.parse(crypto.decryptSimple(user.sensitiveData));
  
  res.json({ ...user, sensitiveData: decrypted });
});
```

### 2. Frontend (Next.js/React)

```typescript
// utils/crypto.ts
import { createEncryption } from '@tigthor/encyption-utils';

export const crypto = createEncryption({ 
  secretKey: process.env.NEXT_PUBLIC_ENCRYPTION_KEY 
});

// In your component
import { crypto } from '../utils/crypto';

const handleSubmit = async (formData) => {
  // Encrypt sensitive data before sending
  const encrypted = crypto.encryptSimple(JSON.stringify(formData));
  
  await fetch('/api/secure-endpoint', {
    method: 'POST',
    body: JSON.stringify({ encryptedData: encrypted }),
  });
};
```

### 3. Quick One-Liners

```typescript
import { quickEncrypt, quickDecrypt } from '@tigthor/encyption-utils';

// Encrypt
const encrypted = quickEncrypt('sensitive data', 'password');

// Decrypt
const original = quickDecrypt(encrypted, 'password');
```

## Environment Variables

```bash
# Backend (.env)
ENCRYPTION_KEY=your-super-secret-backend-key-here

# Frontend (.env.local)
NEXT_PUBLIC_ENCRYPTION_KEY=your-frontend-encryption-key
```

## Security Best Practices

1. **Use different keys** for frontend and backend
2. **Keep keys secret** - never commit them to version control
3. **Use long, random keys** (at least 32 characters)
4. **Rotate keys periodically**
5. **Always use HTTPS** in production

That's it! You're ready to encrypt/decrypt data securely in your applications. 🔐
