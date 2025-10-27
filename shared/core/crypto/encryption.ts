import CryptoJS from 'crypto-js';

export class EncryptionService {
  private static instance: EncryptionService;

  private constructor() {}

  static getInstance(): EncryptionService {
    if (!EncryptionService.instance) {
      EncryptionService.instance = new EncryptionService();
    }
    return EncryptionService.instance;
  }

  /**
   * AES-256-GCM Encryption
   */
  encrypt(data: string, key: string): string {
    try {
      const encrypted = CryptoJS.AES.encrypt(data, key, {
        mode: CryptoJS.mode.GCM,
        padding: CryptoJS.pad.Pkcs7
      });
      return encrypted.toString();
    } catch (error) {
      console.error('Encryption failed:', error);
      throw new Error('Encryption failed');
    }
  }

  /**
   * AES-256-GCM Decryption
   */
  decrypt(encryptedData: string, key: string): string {
    try {
      const decrypted = CryptoJS.AES.decrypt(encryptedData, key, {
        mode: CryptoJS.mode.GCM,
        padding: CryptoJS.pad.Pkcs7
      });
      return decrypted.toString(CryptoJS.enc.Utf8);
    } catch (error) {
      console.error('Decryption failed:', error);
      throw new Error('Decryption failed');
    }
  }

  /**
   * Generate random encryption key
   */
  generateKey(): string {
    return CryptoJS.lib.WordArray.random(32).toString(); // 256-bit key
  }

  /**
   * Hash data using SHA-256
   */
  hash(data: string): string {
    return CryptoJS.SHA256(data).toString();
  }

  /**
   * Generate Node ID from MAC address
   */
  generateNodeId(macAddress: string): string {
    const hash = this.hash(macAddress);
    return hash.substring(0, 10).toUpperCase();
  }
}
