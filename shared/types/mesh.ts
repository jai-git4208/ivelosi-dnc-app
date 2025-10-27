export interface MeshNode {
    nodeId: string;
    macAddress: string;
    rssi: number;
    distance: number;
    lastSeen: number;
    protocol: 'BLE' | 'WIFI_DIRECT' | 'HYBRID';
    trustScore: number;
    isRelay: boolean;
    publicKey?: string;
    deviceInfo?: DeviceInfo;
  }
  
  export interface DeviceInfo {
    platform: 'android' | 'ios' | 'windows' | 'macos' | 'linux';
    version: string;
    model?: string;
  }
  
  export interface ValidatedNode {
    nid: string;
    meshNode: MeshNode;
    publicKey: string;
    sessionKey: string;
    registeredAt: number;
    lastActivity: number;
  }
  
  export interface RoutePath {
    pathId: string;
    destination: string;
    hops: ValidatedNode[];
    totalDistance: number;
    latency: number;
    reliability: number;
  }
  
  export interface Message {
    id: string;
    senderId: string;
    recipientId: string;
    content: string;
    timestamp: number;
    type: MessageType;
    priority: number;
    encrypted: boolean;
    delivered: boolean;
  }
  
  export enum MessageType {
    TEXT = 'TEXT',
    IMAGE = 'IMAGE',
    FILE = 'FILE',
    VOICE = 'VOICE',
    SYSTEM = 'SYSTEM'
  }
  