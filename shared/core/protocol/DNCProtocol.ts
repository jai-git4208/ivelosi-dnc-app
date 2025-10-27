/**
 * DNC Protocol - Core implementation
 * 4-Layer mesh networking architecture
 */

export interface DNCConfig {
    scanInterval: number;
    maxScanInterval: number;
    energySavingMode: boolean;
    byzantineThreshold: number;
    maxHops: number;
    meshRange: number; // meters
  }
  
  export const DEFAULT_CONFIG: DNCConfig = {
    scanInterval: 5000,
    maxScanInterval: 30000,
    energySavingMode: true,
    byzantineThreshold: 0.33,
    maxHops: 5,
    meshRange: 100
  };
  
  export enum ProtocolLayer {
    SIGNAL_FILTRATION = 1,
    NODE_IDENTIFICATION = 2,
    DYNAMIC_ROUTING = 3,
    TRUST_SYSTEM = 4
  }
  
  export enum NodeStatus {
    DISCOVERED = 'DISCOVERED',
    VALIDATED = 'VALIDATED',
    TRUSTED = 'TRUSTED',
    SUSPICIOUS = 'SUSPICIOUS',
    BLOCKED = 'BLOCKED'
  }
  
  export enum MessagePriority {
    LOW = 0,
    NORMAL = 1,
    HIGH = 2,
    URGENT = 3
  }
  