export interface NetworkStatus {
    totalNodesDiscovered: number;
    validatedNodes: number;
    activeConnections: number;
    blockchainIntegrity: boolean;
    networkLoad: number;
    batteryImpact: number;
  }
  
  export interface BlockchainStatus {
    blockCount: number;
    totalTransactions: number;
    isValid: boolean;
    maliciousNodesCount: number;
  }
  