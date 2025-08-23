// Example for Express.js backend
import express from 'express';
import { EncryptionManager } from '../src';

const app = express();
app.use(express.json());

// Initialize encryption with environment variable
const crypto = new EncryptionManager({ 
  secretKey: process.env.ENCRYPTION_KEY || 'default-dev-key-change-in-production'
});

// Middleware to encrypt sensitive request data
const encryptMiddleware = (req: any, res: any, next: any) => {
  if (req.body.sensitive) {
    req.body.encrypted = crypto.encryptSimple(JSON.stringify(req.body.sensitive));
    delete req.body.sensitive;
  }
  next();
};

// API endpoint to store encrypted user data
app.post('/api/users', encryptMiddleware, (req, res) => {
  // req.body.encrypted contains the encrypted sensitive data
  // Store in database...
  
  console.log('Storing encrypted data:', req.body.encrypted.substring(0, 30) + '...');
  
  res.json({ 
    success: true, 
    message: 'User data stored securely' 
  });
});

// API endpoint to retrieve and decrypt user data
app.get('/api/users/:id', (req, res) => {
  // Simulate retrieving encrypted data from database
  const encryptedFromDB = 'simulated-encrypted-data-from-db';
  
  try {
    const decryptedData = crypto.decryptSimple(encryptedFromDB);
    const userData = JSON.parse(decryptedData);
    
    res.json({ 
      success: true, 
      data: userData 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Failed to decrypt user data' 
    });
  }
});

// API endpoint for password-based encryption
app.post('/api/encrypt-with-password', (req, res) => {
  const { data, password } = req.body;
  
  if (!data || !password) {
    return res.status(400).json({ error: 'Data and password are required' });
  }
  
  try {
    const result = crypto.encrypt(data, password);
    res.json({ 
      success: true, 
      encrypted: result 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Encryption failed' 
    });
  }
});

app.post('/api/decrypt-with-password', (req, res) => {
  const { encryptedData, password } = req.body;
  
  if (!encryptedData || !password) {
    return res.status(400).json({ error: 'Encrypted data and password are required' });
  }
  
  try {
    const decrypted = crypto.decrypt(encryptedData, password);
    res.json({ 
      success: true, 
      data: decrypted 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: 'Decryption failed' 
    });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Secure API server running on port ${PORT}`);
});

export default app;
