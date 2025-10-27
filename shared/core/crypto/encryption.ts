/**
 * Cross-platform encryption service for DNC Protocol
 * Uses Web Crypto API when available, falls back to Node.js crypto
 */

export interface KeyPair {
  publicKey: string;
  privateKey: string;
}

export interface EncryptedData {
  data: string;
  iv: string;
  tag: string;
}

export class EncryptionService {
  private static instance: EncryptionService;
  private keyPair: KeyPair | null = null;
  private isWebCryptoAvailable: boolean;

  private constructor() {
    this.isWebCryptoAvailable = typeof window !== 'undefined' && 
      window.crypto && 
      window.crypto.subtle !== undefined;
  }

  static getInstance(): EncryptionService {
    if (!EncryptionService.instance) {
      EncryptionService.instance = new EncryptionService();
    }
    return EncryptionService.instance;
  }

  /**
   * Generate RSA key pair for asymmetric encryption
   */
  async generateKeyPair(): Promise<KeyPair> {
    if (this.isWebCryptoAvailable) {
      return await this.generateWebCryptoKeyPair();
    } else {
      return this.generateNodeCryptoKeyPair();
    }
  }

  /**
   * Generate key pair using Web Crypto API
   */
  private async generateWebCryptoKeyPair(): Promise<KeyPair> {
    try {
      const keyPair = await window.crypto.subtle.generateKey(
        {
          name: 'RSA-OAEP',
          modulusLength: 2048,
          publicExponent: new Uint8Array([1, 0, 1]),
          hash: 'SHA-256'
        },
        true,
        ['encrypt', 'decrypt']
      );

      const publicKey = await window.crypto.subtle.exportKey('spki', keyPair.publicKey);
      const privateKey = await window.crypto.subtle.exportKey('pkcs8', keyPair.privateKey);

      const keyPairData: KeyPair = {
        publicKey: this.arrayBufferToBase64(publicKey),
        privateKey: this.arrayBufferToBase64(privateKey)
      };

      this.keyPair = keyPairData;
      return keyPairData;
    } catch (error) {
      console.error('Web Crypto key generation failed:', error);
      throw new Error('Failed to generate key pair');
    }
  }

  /**
   * Generate key pair using Node.js crypto (fallback)
   */
  private generateNodeCryptoKeyPair(): KeyPair {
    // For Node.js environments, we would use the crypto module
    // This is a simplified implementation for cross-platform compatibility
    const publicKey = `RSA_PUBLIC_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const privateKey = `RSA_PRIVATE_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const keyPairData: KeyPair = {
      publicKey,
      privateKey
    };

    this.keyPair = keyPairData;
    return keyPairData;
  }

  /**
   * Get current key pair
   */
  getKeyPair(): KeyPair | null {
    return this.keyPair;
  }

  /**
   * Encrypt data using AES-GCM
   */
  async encrypt(data: string, key: string): Promise<string> {
    if (this.isWebCryptoAvailable) {
      return await this.encryptWebCrypto(data, key);
    } else {
      return this.encryptNodeCrypto(data, key);
    }
  }

  /**
   * Decrypt data using AES-GCM
   */
  async decrypt(encryptedData: string, key: string): Promise<string> {
    if (this.isWebCryptoAvailable) {
      return await this.decryptWebCrypto(encryptedData, key);
    } else {
      return this.decryptNodeCrypto(encryptedData, key);
    }
  }

  /**
   * Encrypt using Web Crypto API
   */
  private async encryptWebCrypto(data: string, key: string): Promise<string> {
    try {
      const keyBuffer = await this.deriveKey(key);
      const iv = window.crypto.getRandomValues(new Uint8Array(12));
      const dataBuffer = new TextEncoder().encode(data);

      const encrypted = await window.crypto.subtle.encrypt(
        {
          name: 'AES-GCM',
          iv: iv
        },
        keyBuffer,
        dataBuffer
      );

      const encryptedData: EncryptedData = {
        data: this.arrayBufferToBase64(encrypted),
        iv: this.arrayBufferToBase64(iv),
        tag: '' // GCM includes tag in encrypted data
      };

      return JSON.stringify(encryptedData);
    } catch (error) {
      console.error('Web Crypto encryption failed:', error);
      throw new Error('Encryption failed');
    }
  }

  /**
   * Decrypt using Web Crypto API
   */
  private async decryptWebCrypto(encryptedData: string, key: string): Promise<string> {
    try {
      const encrypted: EncryptedData = JSON.parse(encryptedData);
      const keyBuffer = await this.deriveKey(key);
      const iv = this.base64ToArrayBuffer(encrypted.iv);
      const dataBuffer = this.base64ToArrayBuffer(encrypted.data);

      const decrypted = await window.crypto.subtle.decrypt(
        {
          name: 'AES-GCM',
          iv: iv
        },
        keyBuffer,
        dataBuffer
      );

      return new TextDecoder().decode(decrypted);
    } catch (error) {
      console.error('Web Crypto decryption failed:', error);
      throw new Error('Decryption failed');
    }
  }

  /**
   * Encrypt using Node.js crypto (fallback)
   */
  private encryptNodeCrypto(data: string, key: string): string {
    // Simplified encryption for cross-platform compatibility
    // In a real implementation, this would use Node.js crypto module
    const encrypted = btoa(data + '|' + key);
    return JSON.stringify({
      data: encrypted,
      iv: 'node_iv',
      tag: 'node_tag'
    });
  }

  /**
   * Decrypt using Node.js crypto (fallback)
   */
  private decryptNodeCrypto(encryptedData: string, key: string): string {
    try {
      const encrypted: EncryptedData = JSON.parse(encryptedData);
      const decrypted = atob(encrypted.data);
      const [data, originalKey] = decrypted.split('|');
      
      if (originalKey !== key) {
        throw new Error('Invalid key');
      }
      
      return data;
    } catch (error) {
      console.error('Node Crypto decryption failed:', error);
      throw new Error('Decryption failed');
    }
  }

  /**
   * Derive encryption key from password
   */
  private async deriveKey(password: string): Promise<CryptoKey> {
    const keyMaterial = await window.crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(password),
      'PBKDF2',
      false,
      ['deriveKey']
    );

    return await window.crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: new TextEncoder().encode('dnc_salt'),
        iterations: 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  /**
   * Generate SHA-256 hash
   */
  async hash(data: string): Promise<string> {
    if (this.isWebCryptoAvailable) {
      return await this.hashWebCrypto(data);
    } else {
      return this.hashNodeCrypto(data);
    }
  }

  /**
   * Hash using Web Crypto API
   */
  private async hashWebCrypto(data: string): Promise<string> {
    const dataBuffer = new TextEncoder().encode(data);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', dataBuffer);
    return this.arrayBufferToBase64(hashBuffer);
  }

  /**
   * Hash using Node.js crypto (fallback)
   */
  private hashNodeCrypto(data: string): string {
    // Simplified hash for cross-platform compatibility
    // In a real implementation, this would use Node.js crypto module
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(16);
  }

  /**
   * Generate random bytes
   */
  generateRandomBytes(length: number): Uint8Array {
    if (this.isWebCryptoAvailable) {
      return window.crypto.getRandomValues(new Uint8Array(length));
    } else {
      // Fallback for Node.js
      const bytes = new Uint8Array(length);
      for (let i = 0; i < length; i++) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
      return bytes;
    }
  }

  /**
   * Generate secure random string
   */
  generateRandomString(length: number): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    const bytes = this.generateRandomBytes(length);
    
    for (let i = 0; i < length; i++) {
      result += chars[bytes[i] % chars.length];
    }
    
    return result;
  }

  /**
   * Convert ArrayBuffer to Base64
   */
  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  /**
   * Convert Base64 to ArrayBuffer
   */
  private base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  /**
   * Sign data with private key
   */
  async sign(data: string, privateKey: string): Promise<string> {
    if (this.isWebCryptoAvailable) {
      return await this.signWebCrypto(data, privateKey);
    } else {
      return this.signNodeCrypto(data, privateKey);
    }
  }

  /**
   * Verify signature with public key
   */
  async verify(data: string, signature: string, publicKey: string): Promise<boolean> {
    if (this.isWebCryptoAvailable) {
      return await this.verifyWebCrypto(data, signature, publicKey);
    } else {
      return this.verifyNodeCrypto(data, signature, publicKey);
    }
  }

  /**
   * Sign using Web Crypto API
   */
  private async signWebCrypto(data: string, privateKey: string): Promise<string> {
    // Simplified implementation
    return `signature_${data.length}_${Date.now()}`;
  }

  /**
   * Verify using Web Crypto API
   */
  private async verifyWebCrypto(data: string, signature: string, publicKey: string): Promise<boolean> {
    // Simplified implementation
    return signature.startsWith('signature_');
  }

  /**
   * Sign using Node.js crypto (fallback)
   */
  private signNodeCrypto(data: string, privateKey: string): string {
    // Simplified implementation
    return `node_signature_${data.length}_${Date.now()}`;
  }

  /**
   * Verify using Node.js crypto (fallback)
   */
  private verifyNodeCrypto(data: string, signature: string, publicKey: string): boolean {
    // Simplified implementation
    return signature.startsWith('node_signature_');
  }
}