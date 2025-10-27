import { Block, Transaction } from './Block';
import { EncryptionService } from '../crypto/encryption';

export interface BlockchainStatus {
  isValid: boolean;
  blockCount: number;
  totalTransactions: number;
  lastBlockHash: string;
  difficulty: number;
  maliciousNodes: string[];
}

export class Blockchain {
  private static instance: Blockchain;
  private chain: Block[] = [];
  private difficulty: number = 2;
  private encryption: EncryptionService;
  private pendingTransactions: Transaction[] = [];
  private maliciousNodes: Set<string> = new Set();

  private constructor() {
    this.encryption = EncryptionService.getInstance();
    this.chain = [Block.createGenesisBlock()];
  }

  static getInstance(): Blockchain {
    if (!Blockchain.instance) {
      Blockchain.instance = new Blockchain();
    }
    return Blockchain.instance;
  }

  /**
   * Get the latest block
   */
  getLatestBlock(): Block {
    return this.chain[this.chain.length - 1];
  }

  /**
   * Get the entire chain
   */
  getChain(): Block[] {
    return [...this.chain];
  }

  /**
   * Add a new block to the chain
   */
  addBlock(transactions: Transaction[]): Block | null {
    const previousBlock = this.getLatestBlock();
    const newBlock = Block.mineBlock(transactions, previousBlock.hash, this.difficulty);
    
    // Set correct index
    (newBlock as any).index = this.chain.length;

    if (this.isValidNewBlock(newBlock, previousBlock)) {
      this.chain.push(newBlock);
      this.pendingTransactions = [];
      this.adjustDifficulty();
      return newBlock;
    }

    return null;
  }

  /**
   * Add transaction to pending pool
   */
  addTransaction(transaction: Transaction): boolean {
    if (this.isValidTransaction(transaction)) {
      this.pendingTransactions.push(transaction);
      return true;
    }
    return false;
  }

  /**
   * Mine pending transactions into a new block
   */
  minePendingTransactions(): Block | null {
    if (this.pendingTransactions.length === 0) {
      return null;
    }

    return this.addBlock([...this.pendingTransactions]);
  }

  /**
   * Validate the entire blockchain
   */
  isValidChain(): boolean {
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      if (!currentBlock.isValid()) {
        return false;
      }

      if (currentBlock.previousHash !== previousBlock.hash) {
        return false;
      }
    }

    return true;
  }

  /**
   * Validate a new block before adding
   */
  private isValidNewBlock(newBlock: Block, previousBlock: Block): boolean {
    if (newBlock.previousHash !== previousBlock.hash) {
      return false;
    }

    if (!newBlock.isValid()) {
      return false;
    }

    return true;
  }

  /**
   * Validate individual transaction
   */
  private isValidTransaction(transaction: Transaction): boolean {
    // Check if transaction already exists
    for (const block of this.chain) {
      if (block.transactions.some(tx => tx.id === transaction.id)) {
        return false;
      }
    }

    // Check if transaction is already pending
    if (this.pendingTransactions.some(tx => tx.id === transaction.id)) {
      return false;
    }

    // Verify transaction signature and structure
    return this.verifyTransaction(transaction);
  }

  /**
   * Verify transaction integrity
   */
  private verifyTransaction(transaction: Transaction): boolean {
    // Verify required fields
    if (!transaction.id || !transaction.from || !transaction.to || !transaction.type) {
      return false;
    }

    // Verify timestamp is not too old (within 24 hours)
    const maxAge = 24 * 60 * 60 * 1000; // 24 hours
    if (Date.now() - transaction.timestamp > maxAge) {
      return false;
    }

    // Verify hash
    const calculatedHash = this.calculateTransactionHash(transaction);
    if (transaction.hash !== calculatedHash) {
      return false;
    }

    return true;
  }

  /**
   * Calculate transaction hash
   */
  private calculateTransactionHash(transaction: Transaction): string {
    const data = `${transaction.id}${transaction.from}${transaction.to}${transaction.type}${JSON.stringify(transaction.data)}${transaction.timestamp}`;
    return this.encryption.hash(data);
  }

  /**
   * Adjust mining difficulty based on block time
   */
  private adjustDifficulty(): void {
    const targetBlockTime = 60000; // 1 minute
    const adjustmentInterval = 10; // Adjust every 10 blocks

    if (this.chain.length % adjustmentInterval === 0) {
      const lastAdjustmentBlock = this.chain[this.chain.length - adjustmentInterval];
      const timeTaken = this.getLatestBlock().timestamp - lastAdjustmentBlock.timestamp;
      const expectedTime = targetBlockTime * adjustmentInterval;

      if (timeTaken < expectedTime / 2) {
        this.difficulty++;
      } else if (timeTaken > expectedTime * 2) {
        this.difficulty = Math.max(1, this.difficulty - 1);
      }
    }
  }

  /**
   * Get transactions by node ID
   */
  getTransactionsByNode(nodeId: string): Transaction[] {
    const transactions: Transaction[] = [];

    for (const block of this.chain) {
      for (const transaction of block.transactions) {
        if (transaction.from === nodeId || transaction.to === nodeId) {
          transactions.push(transaction);
        }
      }
    }

    return transactions;
  }

  /**
   * Get transactions by type
   */
  getTransactionsByType(type: string): Transaction[] {
    const transactions: Transaction[] = [];

    for (const block of this.chain) {
      for (const transaction of block.transactions) {
        if (transaction.type === type) {
          transactions.push(transaction);
        }
      }
    }

    return transactions;
  }

  /**
   * Flag node as malicious
   */
  flagMaliciousNode(nodeId: string): void {
    this.maliciousNodes.add(nodeId);
    
    // Create a trust update transaction
    const trustUpdateTransaction: Transaction = {
      id: `trust_update_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      from: 'SYSTEM',
      to: nodeId,
      type: 'TRUST_UPDATE',
      data: { 
        action: 'FLAG_MALICIOUS',
        reason: 'Suspicious behavior detected',
        timestamp: Date.now()
      },
      signature: 'system_signature',
      timestamp: Date.now(),
      hash: ''
    };

    trustUpdateTransaction.hash = this.calculateTransactionHash(trustUpdateTransaction);
    this.addTransaction(trustUpdateTransaction);
  }

  /**
   * Check if node is flagged as malicious
   */
  isMaliciousNode(nodeId: string): boolean {
    return this.maliciousNodes.has(nodeId);
  }

  /**
   * Get blockchain status
   */
  getStatus(): BlockchainStatus {
    return {
      isValid: this.isValidChain(),
      blockCount: this.chain.length,
      totalTransactions: this.chain.reduce((sum, block) => sum + block.transactions.length, 0),
      lastBlockHash: this.getLatestBlock().hash,
      difficulty: this.difficulty,
      maliciousNodes: Array.from(this.maliciousNodes)
    };
  }

  /**
   * Replace chain with a longer valid chain
   */
  replaceChain(newChain: Block[]): boolean {
    if (newChain.length <= this.chain.length) {
      return false;
    }

    if (!this.isValidChain()) {
      return false;
    }

    this.chain = newChain;
    return true;
  }

  /**
   * Get pending transactions
   */
  getPendingTransactions(): Transaction[] {
    return [...this.pendingTransactions];
  }

  /**
   * Clear pending transactions
   */
  clearPendingTransactions(): void {
    this.pendingTransactions = [];
  }

  /**
   * Get block by index
   */
  getBlock(index: number): Block | null {
    return this.chain[index] || null;
  }

  /**
   * Get block by hash
   */
  getBlockByHash(hash: string): Block | null {
    return this.chain.find(block => block.hash === hash) || null;
  }
}
