/**
 * Mobile storage utilities for DNC Protocol
 * React Native AsyncStorage wrapper with encryption
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { MobileCrypto } from './crypto';

export interface StorageItem<T = any> {
  value: T;
  encrypted: boolean;
  timestamp: number;
  version: string;
}

export interface StorageOptions {
  encrypt?: boolean;
  ttl?: number; // Time to live in milliseconds
  version?: string;
}

export class MobileStorage {
  private static instance: MobileStorage;
  private crypto: MobileCrypto;
  private encryptionKey: string | null = null;
  private readonly STORAGE_VERSION = '1.0.0';

  private constructor() {
    this.crypto = MobileCrypto.getInstance();
  }

  static getInstance(): MobileStorage {
    if (!MobileStorage.instance) {
      MobileStorage.instance = new MobileStorage();
    }
    return MobileStorage.instance;
  }

  /**
   * Initialize storage with encryption key
   */
  async initialize(): Promise<void> {
    try {
      // Generate or load encryption key
      this.encryptionKey = await this.getOrCreateEncryptionKey();
      console.log('MobileStorage: Initialized successfully');
    } catch (error) {
      console.error('MobileStorage: Initialization failed:', error);
      throw error;
    }
  }

  /**
   * Get or create encryption key
   */
  private async getOrCreateEncryptionKey(): Promise<string> {
    try {
      const existingKey = await AsyncStorage.getItem('DNC_STORAGE_KEY');
      if (existingKey) {
        return existingKey;
      }

      // Generate new encryption key
      const newKey = this.crypto.generateRandomString(32);
      await AsyncStorage.setItem('DNC_STORAGE_KEY', newKey);
      return newKey;
    } catch (error) {
      console.error('MobileStorage: Failed to get/create encryption key:', error);
      throw error;
    }
  }

  /**
   * Store data with optional encryption
   */
  async set<T>(key: string, value: T, options: StorageOptions = {}): Promise<void> {
    try {
      const {
        encrypt = false,
        ttl,
        version = this.STORAGE_VERSION
      } = options;

      let processedValue = value;
      
      // Encrypt if requested
      if (encrypt && this.encryptionKey) {
        const stringValue = JSON.stringify(value);
        processedValue = await this.crypto.encrypt(stringValue, this.encryptionKey) as any;
      }

      const item: StorageItem<T> = {
        value: processedValue,
        encrypted: encrypt,
        timestamp: Date.now(),
        version
      };

      // Add TTL if specified
      if (ttl) {
        item.timestamp = Date.now() + ttl;
      }

      await AsyncStorage.setItem(key, JSON.stringify(item));
      console.log(`MobileStorage: Stored item with key "${key}"`);
    } catch (error) {
      console.error(`MobileStorage: Failed to store item "${key}":`, error);
      throw error;
    }
  }

  /**
   * Retrieve data with optional decryption
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      const itemData = await AsyncStorage.getItem(key);
      if (!itemData) {
        return null;
      }

      const item: StorageItem<T> = JSON.parse(itemData);

      // Check if item has expired
      if (item.timestamp < Date.now()) {
        await this.remove(key);
        return null;
      }

      let value = item.value;

      // Decrypt if encrypted
      if (item.encrypted && this.encryptionKey) {
        const decrypted = await this.crypto.decrypt(value as string, this.encryptionKey);
        value = JSON.parse(decrypted);
      }

      return value;
    } catch (error) {
      console.error(`MobileStorage: Failed to retrieve item "${key}":`, error);
      return null;
    }
  }

  /**
   * Remove data
   */
  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
      console.log(`MobileStorage: Removed item with key "${key}"`);
    } catch (error) {
      console.error(`MobileStorage: Failed to remove item "${key}":`, error);
      throw error;
    }
  }

  /**
   * Clear all data
   */
  async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
      console.log('MobileStorage: Cleared all data');
    } catch (error) {
      console.error('MobileStorage: Failed to clear data:', error);
      throw error;
    }
  }

  /**
   * Get all keys
   */
  async keys(): Promise<string[]> {
    try {
      return await AsyncStorage.getAllKeys();
    } catch (error) {
      console.error('MobileStorage: Failed to get keys:', error);
      return [];
    }
  }

  /**
   * Check if key exists
   */
  async exists(key: string): Promise<boolean> {
    try {
      const value = await AsyncStorage.getItem(key);
      return value !== null;
    } catch (error) {
      console.error(`MobileStorage: Failed to check existence of "${key}":`, error);
      return false;
    }
  }

  /**
   * Get multiple items at once
   */
  async multiGet<T>(keys: string[]): Promise<Array<[string, T | null]>> {
    try {
      const items = await AsyncStorage.multiGet(keys);
      const results: Array<[string, T | null]> = [];

      for (const [key, value] of items) {
        if (value) {
          try {
            const item: StorageItem<T> = JSON.parse(value);
            
            // Check if item has expired
            if (item.timestamp < Date.now()) {
              results.push([key, null]);
              continue;
            }

            let processedValue = item.value;

            // Decrypt if encrypted
            if (item.encrypted && this.encryptionKey) {
              const decrypted = await this.crypto.decrypt(processedValue as string, this.encryptionKey);
              processedValue = JSON.parse(decrypted);
            }

            results.push([key, processedValue]);
          } catch (parseError) {
            console.error(`MobileStorage: Failed to parse item "${key}":`, parseError);
            results.push([key, null]);
          }
        } else {
          results.push([key, null]);
        }
      }

      return results;
    } catch (error) {
      console.error('MobileStorage: Failed to multi-get items:', error);
      return keys.map(key => [key, null]);
    }
  }

  /**
   * Set multiple items at once
   */
  async multiSet<T>(items: Array<[string, T]>, options: StorageOptions = {}): Promise<void> {
    try {
      const storageItems: Array<[string, string]> = [];

      for (const [key, value] of items) {
        const {
          encrypt = false,
          ttl,
          version = this.STORAGE_VERSION
        } = options;

        let processedValue = value;
        
        // Encrypt if requested
        if (encrypt && this.encryptionKey) {
          const stringValue = JSON.stringify(value);
          processedValue = await this.crypto.encrypt(stringValue, this.encryptionKey) as any;
        }

        const item: StorageItem<T> = {
          value: processedValue,
          encrypted: encrypt,
          timestamp: ttl ? Date.now() + ttl : Date.now(),
          version
        };

        storageItems.push([key, JSON.stringify(item)]);
      }

      await AsyncStorage.multiSet(storageItems);
      console.log(`MobileStorage: Stored ${items.length} items`);
    } catch (error) {
      console.error('MobileStorage: Failed to multi-set items:', error);
      throw error;
    }
  }

  /**
   * Remove multiple items at once
   */
  async multiRemove(keys: string[]): Promise<void> {
    try {
      await AsyncStorage.multiRemove(keys);
      console.log(`MobileStorage: Removed ${keys.length} items`);
    } catch (error) {
      console.error('MobileStorage: Failed to multi-remove items:', error);
      throw error;
    }
  }

  /**
   * Get storage size (approximate)
   */
  async getSize(): Promise<number> {
    try {
      const keys = await this.keys();
      let totalSize = 0;

      for (const key of keys) {
        const value = await AsyncStorage.getItem(key);
        if (value) {
          totalSize += new Blob([value]).size;
        }
      }

      return totalSize;
    } catch (error) {
      console.error('MobileStorage: Failed to calculate size:', error);
      return 0;
    }
  }

  /**
   * Clean up expired items
   */
  async cleanup(): Promise<number> {
    try {
      const keys = await this.keys();
      let cleanedCount = 0;

      for (const key of keys) {
        const value = await AsyncStorage.getItem(key);
        if (value) {
          try {
            const item: StorageItem = JSON.parse(value);
            if (item.timestamp < Date.now()) {
              await this.remove(key);
              cleanedCount++;
            }
          } catch (parseError) {
            // Remove corrupted items
            await this.remove(key);
            cleanedCount++;
          }
        }
      }

      console.log(`MobileStorage: Cleaned up ${cleanedCount} expired items`);
      return cleanedCount;
    } catch (error) {
      console.error('MobileStorage: Failed to cleanup:', error);
      return 0;
    }
  }

  /**
   * Export all data (encrypted)
   */
  async exportData(): Promise<string> {
    try {
      const keys = await this.keys();
      const data: Record<string, any> = {};

      for (const key of keys) {
        const value = await this.get(key);
        if (value !== null) {
          data[key] = value;
        }
      }

      const exportData = {
        version: this.STORAGE_VERSION,
        timestamp: Date.now(),
        data
      };

      return JSON.stringify(exportData);
    } catch (error) {
      console.error('MobileStorage: Failed to export data:', error);
      throw error;
    }
  }

  /**
   * Import data
   */
  async importData(exportedData: string): Promise<void> {
    try {
      const parsed = JSON.parse(exportedData);
      
      if (parsed.version !== this.STORAGE_VERSION) {
        throw new Error('Incompatible storage version');
      }

      const items: Array<[string, any]> = Object.entries(parsed.data);
      await this.multiSet(items);

      console.log(`MobileStorage: Imported ${items.length} items`);
    } catch (error) {
      console.error('MobileStorage: Failed to import data:', error);
      throw error;
    }
  }

  /**
   * Get storage statistics
   */
  async getStats(): Promise<{
    totalKeys: number;
    totalSize: number;
    encryptedItems: number;
    expiredItems: number;
  }> {
    try {
      const keys = await this.keys();
      let totalSize = 0;
      let encryptedItems = 0;
      let expiredItems = 0;

      for (const key of keys) {
        const value = await AsyncStorage.getItem(key);
        if (value) {
          totalSize += new Blob([value]).size;
          
          try {
            const item: StorageItem = JSON.parse(value);
            if (item.encrypted) encryptedItems++;
            if (item.timestamp < Date.now()) expiredItems++;
          } catch (parseError) {
            // Ignore parse errors
          }
        }
      }

      return {
        totalKeys: keys.length,
        totalSize,
        encryptedItems,
        expiredItems
      };
    } catch (error) {
      console.error('MobileStorage: Failed to get stats:', error);
      return {
        totalKeys: 0,
        totalSize: 0,
        encryptedItems: 0,
        expiredItems: 0
      };
    }
  }
}
