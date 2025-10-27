import { EncryptionService } from '../crypto/encryption';

interface Block {
  index: number;
  timestamp: number;
  transactions: Transaction[];
  previousHash: string;
  hash: string;
}

interface Transaction {
  from: string;
  to: string;
  success: boolean;
  timestamp: number;
}

interface ReputationScore {
  nid: string;
  score: number;
  totalInteractions: number;
  lastUpdated: number;
}

export class TrustSystem {
  private static instance: TrustSystem;
  private blockchain: Block[] = [];
  private nodeReputations: Map<string, ReputationScore> = new Map();
  private maliciousNodes: Set<string> = new Set();
  private byzantineThreshold = 0.33;
  private encryption: EncryptionService;

  private constructor() {
    this.encryption = EncryptionService.getInstance();
    this.blockchain.push(this.createGenesisBlock());
  }

  static getInstance(): TrustSystem {
    if (!TrustSystem.instance) {
      TrustSystem.instance = new TrustSystem();
    }
    return TrustSystem.instance;
  }

  /**
   * Record interaction and update reputation
   */
  recordInteraction(fromNid: string, toNid: string, successful: boolean): void {
    this.updateReputation(fromNid, successful);
    this.updateReputation(toNid, successful);

    const transaction: Transaction = {
      from: fromNid,
      to: toNid,
      success: successful,
      timestamp: Date.now()
    };

    this.addTransactionToBlock(transaction);
  }

  private updateReputation(nid: string, successful: boolean): void {
    const current = this.nodeReputations.get(nid) || {
      nid,
      score: 50,
      totalInteractions: 0,
      lastUpdated: Date.now()
    };

    const delta = successful ? 2 : -5;
    const newScore = Math.max(0, Math.min(100, current.score + delta));

    this.nodeReputations.set(nid, {
      ...current,
      score: newScore,
      totalInteractions: current.totalInteractions + 1,
      lastUpdated: Date.now()
    });

    if (newScore < 20) {
      this.flagMaliciousNode(nid);
    }
  }

  private flagMaliciousNode(nid: string): void {
    this.maliciousNodes.add(nid);
    console.warn(`Node ${nid} flagged as malicious`);
    this.checkByzantineThreshold();
  }

  private checkByzantineThreshold(): void {
    const totalNodes = this.nodeReputations.size;
    const maliciousCount = this.maliciousNodes.size;

    if (maliciousCount / totalNodes > this.byzantineThreshold) {
      console.error('WARNING: Byzantine threshold exceeded!');
      // Trigger network-wide alert
    }
  }

  getNodeReputation(nid: string): number {
    return this.nodeReputations.get(nid)?.score || 50;
  }

  isTrustedNode(nid: string): boolean {
    const score = this.getNodeReputation(nid);
    return score >= 40 && !this.maliciousNodes.has(nid);
  }

  private addTransactionToBlock(transaction: Transaction): void {
    const lastBlock = this.blockchain[this.blockchain.length - 1];
    
    const newBlock: Block = {
      index: this.blockchain.length,
      timestamp: Date.now(),
      transactions: [transaction],
      previousHash: lastBlock.hash,
      hash: ''
    };

    newBlock.hash = this.calculateHash(newBlock);
    this.blockchain.push(newBlock);
  }

  private calculateHash(block: Block): string {
    const data = `${block.index}${block.timestamp}${block.previousHash}${JSON.stringify(block.transactions)}`;
    return this.encryption.hash(data);
  }

  private createGenesisBlock(): Block {
    return {
      index: 0,
      timestamp: Date.now(),
      transactions: [],
      previousHash: '0',
      hash: 'genesis_hash'
    };
  }

  verifyBlockchain(): boolean {
    for (let i = 1; i < this.blockchain.length; i++) {
      const current = this.blockchain[i];
      const previous = this.blockchain[i - 1];

      if (current.hash !== this.calculateHash(current)) {
        return false;
      }

      if (current.previousHash !== previous.hash) {
        return false;
      }
    }
    return true;
  }

  getBlockchainStatus() {
    return {
      blockCount: this.blockchain.length,
      totalTransactions: this.blockchain.reduce((sum, block) => 
        sum + block.transactions.length, 0),
      isValid: this.verifyBlockchain(),
      maliciousNodesCount: this.maliciousNodes.size
    };
  }
}
