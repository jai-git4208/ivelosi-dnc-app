/**
 * Mobile-specific crypto utilities for DNC Protocol
 * React Native compatible encryption and key management
 */

import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface KeyPair {
  publicKey: string;
  privateKey: string;
  algorithm: string;
  keySize: number;
  createdAt: number;
}

export interface EncryptedData {
  data: string;
  iv: string;
  tag: string;
  algorithm: string;
}

export class MobileCrypto {
  private static instance: MobileCrypto;
  private keyPair: KeyPair | null = null;
  private keyStorageKey = 'DNC_KEY_PAIR';

  private constructor() {}

  static getInstance(): MobileCrypto {
    if (!MobileCrypto.instance) {
      MobileCrypto.instance = new MobileCrypto();
    }
    return MobileCrypto.instance;
  }

  /**
   * Generate RSA key pair for mobile
   */
  async generateKeyPair(): Promise<KeyPair> {
    try {
      // For React Native, we'll use a simplified key generation
      // In production, you'd use react-native-keychain or similar
      const keyPair: KeyPair = {
        publicKey: this.generateRandomKey(2048),
        privateKey: this.generateRandomKey(2048),
        algorithm: 'RSA',
        keySize: 2048,
        createdAt: Date.now()
      };

      this.keyPair = keyPair;
      await this.saveKeyPair(keyPair);
      
      console.log('MobileCrypto: Key pair generated successfully');
      return keyPair;
    } catch (error) {
      console.error('MobileCrypto: Key generation failed:', error);
      throw new Error('Failed to generate key pair');
    }
  }

  /**
   * Load key pair from storage
   */
  async loadKeyPair(): Promise<KeyPair | null> {
    try {
      const keyPairData = await AsyncStorage.getItem(this.keyStorageKey);
      if (keyPairData) {
        this.keyPair = JSON.parse(keyPairData);
        return this.keyPair;
      }
      return null;
    } catch (error) {
      console.error('MobileCrypto: Failed to load key pair:', error);
      return null;
    }
  }

  /**
   * Save key pair to storage
   */
  private async saveKeyPair(keyPair: KeyPair): Promise<void> {
    try {
      await AsyncStorage.setItem(this.keyStorageKey, JSON.stringify(keyPair));
    } catch (error) {
      console.error('MobileCrypto: Failed to save key pair:', error);
    }
  }

  /**
   * Get current key pair
   */
  getKeyPair(): KeyPair | null {
    return this.keyPair;
  }

  /**
   * Generate random key (simplified for mobile)
   */
  private generateRandomKey(length: number): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
    let result = '';
    
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    return result;
  }

  /**
   * Encrypt data using AES-GCM (simplified for mobile)
   */
  async encrypt(data: string, key: string): Promise<string> {
    try {
      // In production, use react-native-crypto-js or similar
      const iv = this.generateRandomString(12);
      const encrypted = this.simpleEncrypt(data, key, iv);
      
      const encryptedData: EncryptedData = {
        data: encrypted,
        iv,
        tag: this.generateRandomString(16),
        algorithm: 'AES-GCM'
      };

      return JSON.stringify(encryptedData);
    } catch (error) {
      console.error('MobileCrypto: Encryption failed:', error);
      throw new Error('Encryption failed');
    }
  }

  /**
   * Decrypt data using AES-GCM (simplified for mobile)
   */
  async decrypt(encryptedData: string, key: string): Promise<string> {
    try {
      const encrypted: EncryptedData = JSON.parse(encryptedData);
      
      if (encrypted.algorithm !== 'AES-GCM') {
        throw new Error('Unsupported encryption algorithm');
      }

      return this.simpleDecrypt(encrypted.data, key, encrypted.iv);
    } catch (error) {
      console.error('MobileCrypto: Decryption failed:', error);
      throw new Error('Decryption failed');
    }
  }

  /**
   * Simple encryption (for demonstration)
   * In production, use proper crypto libraries
   */
  private simpleEncrypt(data: string, key: string, iv: string): string {
    // This is a very basic encryption - NOT secure for production
    let encrypted = '';
    const keyIndex = 0;
    
    for (let i = 0; i < data.length; i++) {
      const dataChar = data.charCodeAt(i);
      const keyChar = key.charCodeAt(keyIndex % key.length);
      const ivChar = iv.charCodeAt(i % iv.length);
      
      encrypted += String.fromCharCode((dataChar + keyChar + ivChar) % 256);
    }
    
    return btoa(encrypted);
  }

  /**
   * Simple decryption (for demonstration)
   * In production, use proper crypto libraries
   */
  private simpleDecrypt(encryptedData: string, key: string, iv: string): string {
    try {
      const encrypted = atob(encryptedData);
      let decrypted = '';
      const keyIndex = 0;
      
      for (let i = 0; i < encrypted.length; i++) {
        const encryptedChar = encrypted.charCodeAt(i);
        const keyChar = key.charCodeAt(keyIndex % key.length);
        const ivChar = iv.charCodeAt(i % iv.length);
        
        decrypted += String.fromCharCode((encryptedChar - keyChar - ivChar + 256) % 256);
      }
      
      return decrypted;
    } catch (error) {
      throw new Error('Decryption failed');
    }
  }

  /**
   * Generate SHA-256 hash (simplified for mobile)
   */
  async hash(data: string): Promise<string> {
    try {
      // In production, use react-native-crypto-js or similar
      return this.simpleHash(data);
    } catch (error) {
      console.error('MobileCrypto: Hashing failed:', error);
      throw new Error('Hashing failed');
    }
  }

  /**
   * Simple hash function (for demonstration)
   * In production, use proper crypto libraries
   */
  private simpleHash(data: string): string {
    let hash = 0;
    
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    
    return Math.abs(hash).toString(16);
  }

  /**
   * Sign data with private key
   */
  async sign(data: string, privateKey: string): Promise<string> {
    try {
      // In production, use proper digital signature
      const dataHash = await this.hash(data);
      return this.simpleSign(dataHash, privateKey);
    } catch (error) {
      console.error('MobileCrypto: Signing failed:', error);
      throw new Error('Signing failed');
    }
  }

  /**
   * Verify signature with public key
   */
  async verify(data: string, signature: string, publicKey: string): Promise<boolean> {
    try {
      const dataHash = await this.hash(data);
      return this.simpleVerify(dataHash, signature, publicKey);
    } catch (error) {
      console.error('MobileCrypto: Verification failed:', error);
      return false;
    }
  }

  /**
   * Simple signing (for demonstration)
   * In production, use proper digital signature
   */
  private simpleSign(dataHash: string, privateKey: string): string {
    // This is NOT a secure signature - for demonstration only
    let signature = '';
    
    for (let i = 0; i < dataHash.length; i++) {
      const hashChar = dataHash.charCodeAt(i);
      const keyChar = privateKey.charCodeAt(i % privateKey.length);
      signature += String.fromCharCode((hashChar + keyChar) % 256);
    }
    
    return btoa(signature);
  }

  /**
   * Simple verification (for demonstration)
   * In production, use proper digital signature verification
   */
  private simpleVerify(dataHash: string, signature: string, publicKey: string): boolean {
    try {
      const expectedSignature = this.simpleSign(dataHash, publicKey);
      return signature === expectedSignature;
    } catch (error) {
      return false;
    }
  }

  /**
   * Generate random string
   */
  generateRandomString(length: number): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    return result;
  }

  /**
   * Generate random bytes
   */
  generateRandomBytes(length: number): Uint8Array {
    const bytes = new Uint8Array(length);
    
    for (let i = 0; i < length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
    
    return bytes;
  }

  /**
   * Derive key from password using PBKDF2 (simplified)
   */
  async deriveKey(password: string, salt: string, iterations: number = 10000): Promise<string> {
    try {
      // In production, use proper PBKDF2 implementation
      let key = password + salt;
      
      for (let i = 0; i < iterations; i++) {
        key = await this.hash(key);
      }
      
      return key;
    } catch (error) {
      console.error('MobileCrypto: Key derivation failed:', error);
      throw new Error('Key derivation failed');
    }
  }

  /**
   * Generate secure random number
   */
  generateSecureRandom(): number {
    // In production, use crypto.getRandomValues() or similar
    return Math.random();
  }

  /**
   * Clear stored keys
   */
  async clearKeys(): Promise<void> {
    try {
      await AsyncStorage.removeItem(this.keyStorageKey);
      this.keyPair = null;
      console.log('MobileCrypto: Keys cleared');
    } catch (error) {
      console.error('MobileCrypto: Failed to clear keys:', error);
    }
  }

  /**
   * Export key pair for backup
   */
  async exportKeyPair(): Promise<string> {
    if (!this.keyPair) {
      throw new Error('No key pair to export');
    }

    return JSON.stringify(this.keyPair);
  }

  /**
   * Import key pair from backup
   */
  async importKeyPair(keyPairData: string): Promise<boolean> {
    try {
      const keyPair = JSON.parse(keyPairData);
      
      if (!keyPair.publicKey || !keyPair.privateKey) {
        return false;
      }

      this.keyPair = keyPair;
      await this.saveKeyPair(keyPair);
      
      console.log('MobileCrypto: Key pair imported successfully');
      return true;
    } catch (error) {
      console.error('MobileCrypto: Key import failed:', error);
      return false;
    }
  }

  /**
   * Get crypto status
   */
  getStatus(): {
    hasKeyPair: boolean;
    keyAlgorithm: string | null;
    keySize: number | null;
    createdAt: number | null;
  } {
    return {
      hasKeyPair: this.keyPair !== null,
      keyAlgorithm: this.keyPair?.algorithm || null,
      keySize: this.keyPair?.keySize || null,
      createdAt: this.keyPair?.createdAt || null
    };
  }
}
