import { EncryptionService } from '../crypto/encryption';

export interface BlockData {
  index: number;
  timestamp: number;
  transactions: Transaction[];
  previousHash: string;
  nonce: number;
  merkleRoot: string;
}

export interface Transaction {
  id: string;
  from: string;
  to: string;
  type: 'MESSAGE' | 'NODE_REGISTRATION' | 'TRUST_UPDATE' | 'ROUTE_UPDATE';
  data: any;
  signature: string;
  timestamp: number;
  hash: string;
}

export class Block {
  public readonly index: number;
  public readonly timestamp: number;
  public readonly transactions: Transaction[];
  public readonly previousHash: string;
  public readonly nonce: number;
  public readonly merkleRoot: string;
  public readonly hash: string;
  public readonly difficulty: number;

  private encryption: EncryptionService;

  constructor(data: BlockData, difficulty: number = 2) {
    this.index = data.index;
    this.timestamp = data.timestamp;
    this.transactions = data.transactions;
    this.previousHash = data.previousHash;
    this.nonce = data.nonce;
    this.merkleRoot = data.merkleRoot;
    this.difficulty = difficulty;
    this.encryption = EncryptionService.getInstance();
    this.hash = this.calculateHash();
  }

  /**
   * Calculate block hash using SHA-256
   */
  private calculateHash(): string {
    const data = `${this.index}${this.timestamp}${this.previousHash}${this.merkleRoot}${this.nonce}`;
    return this.encryption.hash(data);
  }

  /**
   * Verify block integrity
   */
  isValid(): boolean {
    // Verify hash matches calculated hash
    if (this.hash !== this.calculateHash()) {
      return false;
    }

    // Verify proof of work
    if (!this.hasValidProofOfWork()) {
      return false;
    }

    // Verify merkle root
    if (this.merkleRoot !== this.calculateMerkleRoot()) {
      return false;
    }

    // Verify all transactions
    for (const transaction of this.transactions) {
      if (!this.isValidTransaction(transaction)) {
        return false;
      }
    }

    return true;
  }

  /**
   * Check if block meets proof of work requirement
   */
  private hasValidProofOfWork(): boolean {
    const target = '0'.repeat(this.difficulty);
    return this.hash.startsWith(target);
  }

  /**
   * Calculate Merkle root of transactions
   */
  private calculateMerkleRoot(): string {
    if (this.transactions.length === 0) {
      return this.encryption.hash('empty');
    }

    if (this.transactions.length === 1) {
      return this.encryption.hash(this.transactions[0].hash);
    }

    let hashes = this.transactions.map(tx => tx.hash);
    
    while (hashes.length > 1) {
      const nextLevel: string[] = [];
      
      for (let i = 0; i < hashes.length; i += 2) {
        const left = hashes[i];
        const right = i + 1 < hashes.length ? hashes[i + 1] : left;
        nextLevel.push(this.encryption.hash(left + right));
      }
      
      hashes = nextLevel;
    }

    return hashes[0];
  }

  /**
   * Validate individual transaction
   */
  private isValidTransaction(transaction: Transaction): boolean {
    // Verify transaction hash
    const calculatedHash = this.calculateTransactionHash(transaction);
    if (transaction.hash !== calculatedHash) {
      return false;
    }

    // Verify signature (simplified for demo)
    return this.verifyTransactionSignature(transaction);
  }

  /**
   * Calculate transaction hash
   */
  private calculateTransactionHash(transaction: Transaction): string {
    const data = `${transaction.id}${transaction.from}${transaction.to}${transaction.type}${JSON.stringify(transaction.data)}${transaction.timestamp}`;
    return this.encryption.hash(data);
  }

  /**
   * Verify transaction signature
   */
  private verifyTransactionSignature(transaction: Transaction): boolean {
    // In a real implementation, this would verify the digital signature
    // For now, we'll simulate signature verification
    return transaction.signature.length > 0;
  }

  /**
   * Mine block with proof of work
   */
  static mineBlock(transactions: Transaction[], previousHash: string, difficulty: number = 2): Block {
    const timestamp = Date.now();
    const encryption = EncryptionService.getInstance();
    
    // Calculate merkle root
    let merkleRoot = 'empty';
    if (transactions.length > 0) {
      const txHashes = transactions.map(tx => tx.hash);
      merkleRoot = encryption.hash(txHashes.join(''));
    }

    let nonce = 0;
    let hash: string;
    const target = '0'.repeat(difficulty);

    do {
      nonce++;
      const data = `${0}${timestamp}${previousHash}${merkleRoot}${nonce}`;
      hash = encryption.hash(data);
    } while (!hash.startsWith(target));

    const blockData: BlockData = {
      index: 0, // Will be set by blockchain
      timestamp,
      transactions,
      previousHash,
      nonce,
      merkleRoot
    };

    return new Block(blockData, difficulty);
  }

  /**
   * Create genesis block
   */
  static createGenesisBlock(): Block {
    const genesisTransaction: Transaction = {
      id: 'genesis_tx',
      from: '0',
      to: '0',
      type: 'NODE_REGISTRATION',
      data: { message: 'Genesis block' },
      signature: 'genesis_signature',
      timestamp: Date.now(),
      hash: 'genesis_tx_hash'
    };

    return Block.mineBlock([genesisTransaction], '0', 0);
  }

  /**
   * Serialize block to JSON
   */
  toJSON(): string {
    return JSON.stringify({
      index: this.index,
      timestamp: this.timestamp,
      transactions: this.transactions,
      previousHash: this.previousHash,
      nonce: this.nonce,
      merkleRoot: this.merkleRoot,
      hash: this.hash,
      difficulty: this.difficulty
    });
  }

  /**
   * Create block from JSON
   */
  static fromJSON(json: string): Block {
    const data = JSON.parse(json);
    return new Block(data, data.difficulty);
  }
}
