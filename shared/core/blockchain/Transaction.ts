import { EncryptionService } from '../crypto/encryption';

export interface TransactionData {
  id: string;
  from: string;
  to: string;
  type: TransactionType;
  data: any;
  timestamp: number;
}

export enum TransactionType {
  MESSAGE = 'MESSAGE',
  NODE_REGISTRATION = 'NODE_REGISTRATION',
  TRUST_UPDATE = 'TRUST_UPDATE',
  ROUTE_UPDATE = 'ROUTE_UPDATE',
  BLOCKCHAIN_SYNC = 'BLOCKCHAIN_SYNC',
  NODE_DISCOVERY = 'NODE_DISCOVERY'
}

export class Transaction {
  public readonly id: string;
  public readonly from: string;
  public readonly to: string;
  public readonly type: TransactionType;
  public readonly data: any;
  public readonly signature: string;
  public readonly timestamp: number;
  public readonly hash: string;

  private encryption: EncryptionService;

  constructor(data: TransactionData, signature: string) {
    this.id = data.id;
    this.from = data.from;
    this.to = data.to;
    this.type = data.type;
    this.data = data.data;
    this.signature = signature;
    this.timestamp = data.timestamp;
    this.encryption = EncryptionService.getInstance();
    this.hash = this.calculateHash();
  }

  /**
   * Calculate transaction hash
   */
  private calculateHash(): string {
    const data = `${this.id}${this.from}${this.to}${this.type}${JSON.stringify(this.data)}${this.timestamp}`;
    return this.encryption.hash(data);
  }

  /**
   * Verify transaction signature
   */
  verifySignature(publicKey: string): boolean {
    // In a real implementation, this would verify the digital signature
    // using the public key. For now, we'll simulate verification.
    return this.signature.length > 0 && publicKey.length > 0;
  }

  /**
   * Verify transaction integrity
   */
  isValid(): boolean {
    // Check required fields
    if (!this.id || !this.from || !this.to || !this.type) {
      return false;
    }

    // Check timestamp is not too old (within 24 hours)
    const maxAge = 24 * 60 * 60 * 1000; // 24 hours
    if (Date.now() - this.timestamp > maxAge) {
      return false;
    }

    // Verify hash
    if (this.hash !== this.calculateHash()) {
      return false;
    }

    return true;
  }

  /**
   * Create a message transaction
   */
  static createMessageTransaction(
    from: string,
    to: string,
    message: string,
    messageId: string,
    signature: string
  ): Transaction {
    const data: TransactionData = {
      id: `msg_${messageId}`,
      from,
      to,
      type: TransactionType.MESSAGE,
      data: {
        message,
        messageId,
        encrypted: true
      },
      timestamp: Date.now()
    };

    return new Transaction(data, signature);
  }

  /**
   * Create a node registration transaction
   */
  static createNodeRegistrationTransaction(
    nodeId: string,
    publicKey: string,
    deviceInfo: any,
    signature: string
  ): Transaction {
    const data: TransactionData = {
      id: `reg_${nodeId}_${Date.now()}`,
      from: nodeId,
      to: 'NETWORK',
      type: TransactionType.NODE_REGISTRATION,
      data: {
        publicKey,
        deviceInfo,
        capabilities: ['MESSAGE', 'RELAY', 'DISCOVERY']
      },
      timestamp: Date.now()
    };

    return new Transaction(data, signature);
  }

  /**
   * Create a trust update transaction
   */
  static createTrustUpdateTransaction(
    from: string,
    targetNode: string,
    trustScore: number,
    reason: string,
    signature: string
  ): Transaction {
    const data: TransactionData = {
      id: `trust_${from}_${targetNode}_${Date.now()}`,
      from,
      to: targetNode,
      type: TransactionType.TRUST_UPDATE,
      data: {
        trustScore,
        reason,
        previousScore: 0 // Would be fetched from blockchain
      },
      timestamp: Date.now()
    };

    return new Transaction(data, signature);
  }

  /**
   * Create a route update transaction
   */
  static createRouteUpdateTransaction(
    from: string,
    routeData: any,
    signature: string
  ): Transaction {
    const data: TransactionData = {
      id: `route_${from}_${Date.now()}`,
      from,
      to: 'NETWORK',
      type: TransactionType.ROUTE_UPDATE,
      data: {
        routes: routeData,
        timestamp: Date.now()
      },
      timestamp: Date.now()
    };

    return new Transaction(data, signature);
  }

  /**
   * Create a blockchain sync transaction
   */
  static createBlockchainSyncTransaction(
    from: string,
    blockHashes: string[],
    signature: string
  ): Transaction {
    const data: TransactionData = {
      id: `sync_${from}_${Date.now()}`,
      from,
      to: 'NETWORK',
      type: TransactionType.BLOCKCHAIN_SYNC,
      data: {
        blockHashes,
        lastBlockIndex: blockHashes.length - 1
      },
      timestamp: Date.now()
    };

    return new Transaction(data, signature);
  }

  /**
   * Create a node discovery transaction
   */
  static createNodeDiscoveryTransaction(
    from: string,
    discoveredNodes: string[],
    signature: string
  ): Transaction {
    const data: TransactionData = {
      id: `discovery_${from}_${Date.now()}`,
      from,
      to: 'NETWORK',
      type: TransactionType.NODE_DISCOVERY,
      data: {
        discoveredNodes,
        discoveryMethod: 'BLE_WIFI_HYBRID'
      },
      timestamp: Date.now()
    };

    return new Transaction(data, signature);
  }

  /**
   * Serialize transaction to JSON
   */
  toJSON(): string {
    return JSON.stringify({
      id: this.id,
      from: this.from,
      to: this.to,
      type: this.type,
      data: this.data,
      signature: this.signature,
      timestamp: this.timestamp,
      hash: this.hash
    });
  }

  /**
   * Create transaction from JSON
   */
  static fromJSON(json: string): Transaction {
    const data = JSON.parse(json);
    return new Transaction(
      {
        id: data.id,
        from: data.from,
        to: data.to,
        type: data.type,
        data: data.data,
        timestamp: data.timestamp
      },
      data.signature
    );
  }

  /**
   * Get transaction age in milliseconds
   */
  getAge(): number {
    return Date.now() - this.timestamp;
  }

  /**
   * Check if transaction is expired
   */
  isExpired(maxAge: number = 24 * 60 * 60 * 1000): boolean {
    return this.getAge() > maxAge;
  }

  /**
   * Get transaction size in bytes (approximate)
   */
  getSize(): number {
    return new Blob([this.toJSON()]).size;
  }
}
