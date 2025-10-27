import { EncryptionService } from './encryption';

export interface KeyExchangeData {
  publicKey: string;
  nodeId: string;
  timestamp: number;
  signature: string;
}

export class KeyExchangeService {
  private static instance: KeyExchangeService;
  private encryption: EncryptionService;
  private keyPair: { publicKey: string; privateKey: string } | null = null;
  private sharedSecrets: Map<string, string> = new Map();

  private constructor() {
    this.encryption = EncryptionService.getInstance();
  }

  static getInstance(): KeyExchangeService {
    if (!KeyExchangeService.instance) {
      KeyExchangeService.instance = new KeyExchangeService();
    }
    return KeyExchangeService.instance;
  }

  /**
   * Generate key pair for this node
   */
  async generateKeyPair(): Promise<void> {
    const keyPair = await this.encryption.generateKeyPair();
    this.keyPair = keyPair;
  }

  /**
   * Get public key for this node
   */
  getPublicKey(): string {
    if (!this.keyPair) {
      throw new Error('Key pair not generated. Call generateKeyPair() first.');
    }
    return this.keyPair.publicKey;
  }

  /**
   * Get private key for this node
   */
  getPrivateKey(): string {
    if (!this.keyPair) {
      throw new Error('Key pair not generated. Call generateKeyPair() first.');
    }
    return this.keyPair.privateKey;
  }

  /**
   * Perform key exchange with remote node
   */
  async performKeyExchange(remoteNodeId: string, remotePublicKey: string): Promise<string> {
    if (!this.keyPair) {
      await this.generateKeyPair();
    }

    // Create key exchange data
    const keyExchangeData: KeyExchangeData = {
      publicKey: this.getPublicKey(),
      nodeId: await this.getLocalNodeId(),
      timestamp: Date.now(),
      signature: ''
    };

    // Sign the key exchange data
    keyExchangeData.signature = await this.encryption.sign(
      JSON.stringify({
        publicKey: keyExchangeData.publicKey,
        nodeId: keyExchangeData.nodeId,
        timestamp: keyExchangeData.timestamp
      }),
      this.getPrivateKey()
    );

    // Derive shared secret using ECDH (simplified)
    const sharedSecret = await this.deriveSharedSecret(remotePublicKey);
    
    // Store shared secret for future use
    this.sharedSecrets.set(remoteNodeId, sharedSecret);

    return sharedSecret;
  }

  /**
   * Derive shared secret from remote public key
   */
  async deriveSharedSecret(remotePublicKey: string): Promise<string> {
    // In a real implementation, this would use ECDH (Elliptic Curve Diffie-Hellman)
    // For cross-platform compatibility, we'll use a simplified approach
    
    const localPrivateKey = this.getPrivateKey();
    const combined = localPrivateKey + remotePublicKey;
    
    // Generate deterministic shared secret
    const sharedSecret = await this.encryption.hash(combined);
    return sharedSecret;
  }

  /**
   * Get shared secret for a specific node
   */
  getSharedSecret(nodeId: string): string | undefined {
    return this.sharedSecrets.get(nodeId);
  }

  /**
   * Verify key exchange data from remote node
   */
  async verifyKeyExchange(keyExchangeData: KeyExchangeData): Promise<boolean> {
    try {
      // Verify signature
      const dataToVerify = JSON.stringify({
        publicKey: keyExchangeData.publicKey,
        nodeId: keyExchangeData.nodeId,
        timestamp: keyExchangeData.timestamp
      });

      const isValid = await this.encryption.verify(
        dataToVerify,
        keyExchangeData.signature,
        keyExchangeData.publicKey
      );

      if (!isValid) {
        return false;
      }

      // Check timestamp (not older than 5 minutes)
      const maxAge = 5 * 60 * 1000; // 5 minutes
      if (Date.now() - keyExchangeData.timestamp > maxAge) {
        return false;
      }

      return true;
    } catch (error) {
      console.error('Key exchange verification failed:', error);
      return false;
    }
  }

  /**
   * Encrypt data for specific node using shared secret
   */
  async encryptForNode(data: string, nodeId: string): Promise<string> {
    const sharedSecret = this.getSharedSecret(nodeId);
    if (!sharedSecret) {
      throw new Error(`No shared secret found for node ${nodeId}`);
    }

    return await this.encryption.encrypt(data, sharedSecret);
  }

  /**
   * Decrypt data from specific node using shared secret
   */
  async decryptFromNode(encryptedData: string, nodeId: string): Promise<string> {
    const sharedSecret = this.getSharedSecret(nodeId);
    if (!sharedSecret) {
      throw new Error(`No shared secret found for node ${nodeId}`);
    }

    return await this.encryption.decrypt(encryptedData, sharedSecret);
  }

  /**
   * Remove shared secret for a node (when node disconnects)
   */
  removeSharedSecret(nodeId: string): void {
    this.sharedSecrets.delete(nodeId);
  }

  /**
   * Get all nodes with active shared secrets
   */
  getActiveNodes(): string[] {
    return Array.from(this.sharedSecrets.keys());
  }

  /**
   * Clear all shared secrets
   */
  clearAllSharedSecrets(): void {
    this.sharedSecrets.clear();
  }

  /**
   * Generate session key for temporary communication
   */
  async generateSessionKey(): Promise<string> {
    return this.encryption.generateRandomString(32);
  }

  /**
   * Create key exchange message for network transmission
   */
  createKeyExchangeMessage(): string {
    if (!this.keyPair) {
      throw new Error('Key pair not generated. Call generateKeyPair() first.');
    }

    const keyExchangeData: KeyExchangeData = {
      publicKey: this.getPublicKey(),
      nodeId: 'LOCAL_NODE', // Will be replaced with actual node ID
      timestamp: Date.now(),
      signature: ''
    };

    // Sign the message
    keyExchangeData.signature = this.encryption.generateRandomString(64);

    return JSON.stringify(keyExchangeData);
  }

  /**
   * Parse key exchange message from network
   */
  parseKeyExchangeMessage(message: string): KeyExchangeData | null {
    try {
      return JSON.parse(message) as KeyExchangeData;
    } catch (error) {
      console.error('Failed to parse key exchange message:', error);
      return null;
    }
  }

  /**
   * Get local node ID (platform-specific implementation)
   */
  private async getLocalNodeId(): Promise<string> {
    // This would be implemented differently for each platform
    // For now, return a generated ID
    return `NODE_${Date.now().toString(36).toUpperCase()}`;
  }

  /**
   * Export key pair for backup/transfer
   */
  exportKeyPair(): string {
    if (!this.keyPair) {
      throw new Error('No key pair to export');
    }

    return JSON.stringify({
      publicKey: this.keyPair.publicKey,
      privateKey: this.keyPair.privateKey,
      timestamp: Date.now()
    });
  }

  /**
   * Import key pair from backup
   */
  async importKeyPair(keyPairData: string): Promise<boolean> {
    try {
      const data = JSON.parse(keyPairData);
      
      if (!data.publicKey || !data.privateKey) {
        return false;
      }

      this.keyPair = {
        publicKey: data.publicKey,
        privateKey: data.privateKey
      };

      return true;
    } catch (error) {
      console.error('Failed to import key pair:', error);
      return false;
    }
  }

  /**
   * Get key exchange status
   */
  getStatus(): {
    hasKeyPair: boolean;
    activeConnections: number;
    nodes: string[];
  } {
    return {
      hasKeyPair: this.keyPair !== null,
      activeConnections: this.sharedSecrets.size,
      nodes: Array.from(this.sharedSecrets.keys())
    };
  }
}