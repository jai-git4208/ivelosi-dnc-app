/**
 * DNC Protocol Configuration Constants
 * Cross-platform configuration for all DNC components
 */

export interface DNCConfig {
  // Scanning Configuration
  scanInterval: number;
  maxScanInterval: number;
  energySavingMode: boolean;
  
  // Network Configuration
  byzantineThreshold: number;
  maxHops: number;
  meshRange: number; // meters
  
  // Security Configuration
  encryptionAlgorithm: string;
  keySize: number;
  trustThreshold: number;
  
  // Performance Configuration
  maxConcurrentConnections: number;
  messageTimeout: number;
  retryAttempts: number;
  
  // Platform-specific settings
  platform: 'mobile' | 'desktop' | 'web';
  bluetoothEnabled: boolean;
  wifiDirectEnabled: boolean;
}

export const DEFAULT_CONFIG: DNCConfig = {
  // Scanning - Energy optimized
  scanInterval: 5000,        // 5 seconds base interval
  maxScanInterval: 30000,    // 30 seconds max interval
  energySavingMode: true,    // Enable adaptive scanning
  
  // Network - Byzantine fault tolerance
  byzantineThreshold: 0.33,  // 33% malicious node threshold
  maxHops: 5,                // Maximum routing hops
  meshRange: 100,            // 100m mesh range
  
  // Security - Strong encryption
  encryptionAlgorithm: 'AES-GCM',
  keySize: 256,
  trustThreshold: 40,        // Minimum trust score
  
  // Performance - Optimized for mobile
  maxConcurrentConnections: 10,
  messageTimeout: 30000,     // 30 seconds
  retryAttempts: 3,
  
  // Platform detection
  platform: 'mobile',
  bluetoothEnabled: true,
  wifiDirectEnabled: true
};

export const MOBILE_CONFIG: DNCConfig = {
  ...DEFAULT_CONFIG,
  platform: 'mobile',
  scanInterval: 3000,        // More frequent scanning on mobile
  maxScanInterval: 20000,    // Shorter max interval
  maxConcurrentConnections: 8,
  energySavingMode: true
};

export const DESKTOP_CONFIG: DNCConfig = {
  ...DEFAULT_CONFIG,
  platform: 'desktop',
  scanInterval: 10000,       // Less frequent scanning on desktop
  maxScanInterval: 60000,    // Longer max interval
  maxConcurrentConnections: 20,
  energySavingMode: false    // Desktop can afford more power
};

export const WEB_CONFIG: DNCConfig = {
  ...DEFAULT_CONFIG,
  platform: 'web',
  scanInterval: 15000,       // Web has limited access to hardware
  maxScanInterval: 45000,
  maxConcurrentConnections: 5,
  bluetoothEnabled: false,   // Limited Bluetooth support in web
  wifiDirectEnabled: false   // No WiFi Direct in web
};

// Protocol Constants
export const PROTOCOL_VERSION = '1.0.0';
export const PROTOCOL_NAME = 'DNC';

// Message Types
export const MESSAGE_TYPES = {
  TEXT: 'TEXT',
  IMAGE: 'IMAGE',
  FILE: 'FILE',
  VOICE: 'VOICE',
  SYSTEM: 'SYSTEM',
  CONTROL: 'CONTROL'
} as const;

// Node Status
export const NODE_STATUS = {
  DISCOVERED: 'DISCOVERED',
  VALIDATED: 'VALIDATED',
  TRUSTED: 'TRUSTED',
  SUSPICIOUS: 'SUSPICIOUS',
  BLOCKED: 'BLOCKED'
} as const;

// Protocol Layers
export const PROTOCOL_LAYERS = {
  SIGNAL_FILTRATION: 1,
  NODE_IDENTIFICATION: 2,
  DYNAMIC_ROUTING: 3,
  TRUST_SYSTEM: 4
} as const;

// Message Priority
export const MESSAGE_PRIORITY = {
  LOW: 0,
  NORMAL: 1,
  HIGH: 2,
  URGENT: 3
} as const;

// Trust Score Ranges
export const TRUST_SCORES = {
  MIN: 0,
  MAX: 100,
  SUSPICIOUS_THRESHOLD: 20,
  TRUSTED_THRESHOLD: 40,
  EXCELLENT_THRESHOLD: 80
} as const;

// Network Constants
export const NETWORK_CONSTANTS = {
  MAX_MESSAGE_SIZE: 1024 * 1024,    // 1MB max message size
  MAX_BATCH_SIZE: 10,               // Max messages per batch
  HEARTBEAT_INTERVAL: 30000,        // 30 seconds
  CONNECTION_TIMEOUT: 60000,        // 60 seconds
  CLEANUP_INTERVAL: 300000          // 5 minutes
} as const;

// Encryption Constants
export const ENCRYPTION_CONSTANTS = {
  AES_KEY_SIZE: 256,
  RSA_KEY_SIZE: 2048,
  IV_LENGTH: 12,                    // GCM IV length
  TAG_LENGTH: 16,                   // GCM tag length
  SALT_LENGTH: 32,                  // PBKDF2 salt length
  ITERATIONS: 100000                // PBKDF2 iterations
} as const;

// Platform Detection
export function detectPlatform(): 'mobile' | 'desktop' | 'web' {
  if (typeof window === 'undefined') {
    return 'desktop'; // Node.js environment
  }
  
  if (typeof navigator !== 'undefined') {
    const userAgent = navigator.userAgent.toLowerCase();
    
    if (/android|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent)) {
      return 'mobile';
    }
  }
  
  return 'web';
}

// Get platform-specific configuration
export function getPlatformConfig(): DNCConfig {
  const platform = detectPlatform();
  
  switch (platform) {
    case 'mobile':
      return MOBILE_CONFIG;
    case 'desktop':
      return DESKTOP_CONFIG;
    case 'web':
      return WEB_CONFIG;
    default:
      return DEFAULT_CONFIG;
  }
}

// Feature Detection
export function detectFeatures(): {
  bluetooth: boolean;
  wifiDirect: boolean;
  webRTC: boolean;
  webCrypto: boolean;
} {
  const features = {
    bluetooth: false,
    wifiDirect: false,
    webRTC: false,
    webCrypto: false
  };

  if (typeof window !== 'undefined') {
    // Bluetooth detection
    features.bluetooth = !!(navigator as any).bluetooth;
    
    // WiFi Direct detection (limited support)
    features.wifiDirect = false; // Not available in web browsers
    
    // WebRTC detection
    features.webRTC = !!(window.RTCPeerConnection || (window as any).webkitRTCPeerConnection);
    
    // Web Crypto detection
    features.webCrypto = !!(window.crypto && window.crypto.subtle);
  }

  return features;
}

// Error Codes
export const ERROR_CODES = {
  NETWORK_ERROR: 'NETWORK_ERROR',
  ENCRYPTION_ERROR: 'ENCRYPTION_ERROR',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  ROUTING_ERROR: 'ROUTING_ERROR',
  TRUST_ERROR: 'TRUST_ERROR',
  TIMEOUT_ERROR: 'TIMEOUT_ERROR',
  PERMISSION_ERROR: 'PERMISSION_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR'
} as const;

// Event Types
export const EVENT_TYPES = {
  NODE_DISCOVERED: 'NODE_DISCOVERED',
  NODE_VALIDATED: 'NODE_VALIDATED',
  NODE_CONNECTED: 'NODE_CONNECTED',
  NODE_DISCONNECTED: 'NODE_DISCONNECTED',
  MESSAGE_RECEIVED: 'MESSAGE_RECEIVED',
  MESSAGE_SENT: 'MESSAGE_SENT',
  TRUST_UPDATED: 'TRUST_UPDATED',
  ROUTE_UPDATED: 'ROUTE_UPDATED',
  BLOCKCHAIN_UPDATED: 'BLOCKCHAIN_UPDATED',
  ERROR_OCCURRED: 'ERROR_OCCURRED'
} as const;
