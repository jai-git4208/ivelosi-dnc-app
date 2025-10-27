/**
 * Core types for DNC Protocol
 * Cross-platform type definitions
 */

export * from './mesh';
export * from './messages';

// Base interfaces
export interface BaseEntity {
  id: string;
  createdAt: number;
  updatedAt: number;
}

export interface NetworkEntity extends BaseEntity {
  nodeId: string;
  publicKey: string;
  lastSeen: number;
  isActive: boolean;
}

// Error handling
export interface DNCError {
  code: string;
  message: string;
  details?: any;
  timestamp: number;
  nodeId?: string;
}

export class DNCException extends Error {
  public readonly code: string;
  public readonly details?: any;
  public readonly timestamp: number;
  public readonly nodeId?: string;

  constructor(error: DNCError) {
    super(error.message);
    this.name = 'DNCException';
    this.code = error.code;
    this.details = error.details;
    this.timestamp = error.timestamp;
    this.nodeId = error.nodeId;
  }
}

// Event system
export interface DNCEvent {
  type: string;
  data: any;
  timestamp: number;
  nodeId?: string;
}

export interface EventListener {
  (event: DNCEvent): void;
}

// Configuration
export interface DNCConfiguration {
  scanning: {
    interval: number;
    maxInterval: number;
    energySaving: boolean;
  };
  network: {
    maxHops: number;
    meshRange: number;
    byzantineThreshold: number;
  };
  security: {
    encryptionAlgorithm: string;
    keySize: number;
    trustThreshold: number;
  };
  performance: {
    maxConnections: number;
    messageTimeout: number;
    retryAttempts: number;
  };
}

// Status interfaces
export interface SystemStatus {
  isOnline: boolean;
  isScanning: boolean;
  isInitialized: boolean;
  uptime: number;
  memoryUsage: number;
  batteryLevel?: number;
}

export interface NetworkMetrics {
  totalNodes: number;
  activeConnections: number;
  messagesPerSecond: number;
  averageLatency: number;
  packetLoss: number;
  bandwidth: number;
}

// Utility types
export type Platform = 'android' | 'ios' | 'windows' | 'macos' | 'linux' | 'web';
export type Protocol = 'BLE' | 'WIFI_DIRECT' | 'HYBRID';
export type MessageType = 'TEXT' | 'IMAGE' | 'FILE' | 'VOICE' | 'SYSTEM' | 'CONTROL';
export type NodeStatus = 'DISCOVERED' | 'VALIDATED' | 'TRUSTED' | 'SUSPICIOUS' | 'BLOCKED';
export type MessagePriority = 0 | 1 | 2 | 3;

// Callback types
export type NodeDiscoveredCallback = (node: import('./mesh').MeshNode) => void;
export type MessageReceivedCallback = (message: import('./mesh').Message) => void;
export type NetworkStatusCallback = (status: import('./mesh').NetworkStatus) => void;
export type ErrorCallback = (error: DNCError) => void;

// Promise types
export type AsyncResult<T> = Promise<T>;
export type AsyncVoid = Promise<void>;
export type AsyncBoolean = Promise<boolean>;

// Generic response types
export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: DNCError;
  timestamp: number;
}

export interface PaginatedResponse<T> extends APIResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
}

// Storage interfaces
export interface StorageAdapter {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
  clear(): Promise<void>;
  keys(): Promise<string[]>;
}

// Logger interface
export interface Logger {
  debug(message: string, ...args: any[]): void;
  info(message: string, ...args: any[]): void;
  warn(message: string, ...args: any[]): void;
  error(message: string, ...args: any[]): void;
}

// Service interfaces
export interface Service {
  initialize(): Promise<void>;
  start(): Promise<void>;
  stop(): Promise<void>;
  isRunning(): boolean;
}

export interface NetworkService extends Service {
  discoverNodes(): Promise<import('./mesh').MeshNode[]>;
  connectToNode(nodeId: string): Promise<boolean>;
  disconnectFromNode(nodeId: string): Promise<void>;
  sendMessage(message: import('./mesh').Message): Promise<boolean>;
}

export interface CryptoService extends Service {
  generateKeyPair(): Promise<{ publicKey: string; privateKey: string }>;
  encrypt(data: string, key: string): Promise<string>;
  decrypt(encryptedData: string, key: string): Promise<string>;
  sign(data: string, privateKey: string): Promise<string>;
  verify(data: string, signature: string, publicKey: string): Promise<boolean>;
}

// Factory interfaces
export interface ServiceFactory {
  createNetworkService(): NetworkService;
  createCryptoService(): CryptoService;
  createStorageAdapter(): StorageAdapter;
  createLogger(): Logger;
}

// Constants
export const DNC_CONSTANTS = {
  VERSION: '1.0.0',
  PROTOCOL_NAME: 'DNC',
  MAX_MESSAGE_SIZE: 1024 * 1024, // 1MB
  MAX_NODES: 1000,
  DEFAULT_TIMEOUT: 30000, // 30 seconds
  HEARTBEAT_INTERVAL: 30000, // 30 seconds
} as const;
