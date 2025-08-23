// Example for Next.js frontend
'use client';

import { useState } from 'react';
import { createEncryption } from '../src';

// Create encryption instance for client-side use
const crypto = createEncryption({ 
  secretKey: process.env.NEXT_PUBLIC_ENCRYPTION_KEY || 'frontend-key-123'
});

export default function SecureForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    ssn: '',
  });
  const [encryptedData, setEncryptedData] = useState('');
  const [decryptedData, setDecryptedData] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      // Encrypt sensitive data before sending to API
      const encrypted = crypto.encryptSimple(JSON.stringify(formData));
      setEncryptedData(encrypted);
      
      // Send encrypted data to your API
      const response = await fetch('/api/secure-endpoint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ encryptedData: encrypted }),
      });
      
      if (response.ok) {
        alert('Data sent securely!');
      }
    } catch (error) {
      console.error('Encryption error:', error);
    }
  };

  const handleDecrypt = () => {
    if (encryptedData) {
      try {
        const decrypted = crypto.decryptSimple(encryptedData);
        setDecryptedData(decrypted);
      } catch (error) {
        console.error('Decryption error:', error);
      }
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4">Secure Form Example</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Name:
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Email:
          </label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700">
            SSN (Sensitive):
          </label>
          <input
            type="password"
            value={formData.ssn}
            onChange={(e) => setFormData({ ...formData, ssn: e.target.value })}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>
        
        <button
          type="submit"
          className="w-full bg-blue-500 text-white py-2 px-4 rounded-md hover:bg-blue-600"
        >
          Submit Securely
        </button>
      </form>
      
      {encryptedData && (
        <div className="mt-6">
          <h3 className="font-semibold">Encrypted Data:</h3>
          <p className="text-xs bg-gray-100 p-2 rounded break-all">
            {encryptedData.substring(0, 100)}...
          </p>
          <button
            onClick={handleDecrypt}
            className="mt-2 bg-green-500 text-white py-1 px-3 rounded text-sm"
          >
            Decrypt to Verify
          </button>
        </div>
      )}
      
      {decryptedData && (
        <div className="mt-4">
          <h3 className="font-semibold">Decrypted Data:</h3>
          <pre className="text-xs bg-gray-100 p-2 rounded">
            {JSON.stringify(JSON.parse(decryptedData), null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

// Hook for using encryption in components
export function useEncryption() {
  const encryptData = (data: any): string => {
    return crypto.encryptSimple(JSON.stringify(data));
  };
  
  const decryptData = (encryptedString: string): any => {
    const decrypted = crypto.decryptSimple(encryptedString);
    return JSON.parse(decrypted);
  };
  
  return { encryptData, decryptData };
}

// Utility for API calls with automatic encryption
export async function secureApiCall(
  endpoint: string,
  data: any,
  options: RequestInit = {}
) {
  const encrypted = crypto.encryptSimple(JSON.stringify(data));
  
  return fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    body: JSON.stringify({ encryptedData: encrypted }),
    ...options,
  });
}
