import { Platform, PermissionsAndroid } from 'react-native';
import { MeshNode, DeviceInfo } from '../../../shared/types/mesh';
import { DNCConfig } from '../../../shared/constants/config';

export interface WiFiDirectDevice {
  deviceName: string;
  deviceAddress: string;
  isGroupOwner: boolean;
  isGroupOwnerCapable: boolean;
  primaryDeviceType: string;
  secondaryDeviceType: string;
  wpsConfigMethodsSupported: number;
  deviceCapability: number;
  groupCapability: number;
  status: number;
}

export interface WiFiDirectGroup {
  groupName: string;
  owner: WiFiDirectDevice;
  clients: WiFiDirectDevice[];
  isGroupOwner: boolean;
}

export interface WiFiDirectScanResult {
  device: WiFiDirectDevice;
  timestamp: number;
  signalStrength: number;
}

export class WiFiDirectService {
  private static instance: WiFiDirectService;
  private isScanning: boolean = false;
  private discoveredPeers: Map<string, WiFiDirectScanResult> = new Map();
  private scanCallbacks: ((device: MeshNode) => void)[] = [];
  private config: DNCConfig;
  private scanTimeout: NodeJS.Timeout | null = null;
  private currentGroup: WiFiDirectGroup | null = null;

  private constructor(config: DNCConfig) {
    this.config = config;
  }

  static getInstance(config?: DNCConfig): WiFiDirectService {
    if (!WiFiDirectService.instance) {
      WiFiDirectService.instance = new WiFiDirectService(config || require('../../../shared/constants/config').DEFAULT_CONFIG);
    }
    return WiFiDirectService.instance;
  }

  /**
   * Request WiFi Direct permissions
   */
  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
          PermissionsAndroid.PERMISSIONS.CHANGE_WIFI_STATE,
          PermissionsAndroid.PERMISSIONS.ACCESS_WIFI_STATE,
        ]);

        const allGranted = Object.values(granted).every(
          permission => permission === PermissionsAndroid.RESULTS.GRANTED
        );

        if (allGranted) {
          console.log('WiFiDirectService: All permissions granted');
          return true;
        } else {
          console.warn('WiFiDirectService: Some permissions denied');
          return false;
        }
      } catch (error) {
        console.error('WiFiDirectService: Permission request failed:', error);
        return false;
      }
    }

    // iOS doesn't support WiFi Direct
    if (Platform.OS === 'ios') {
      console.warn('WiFiDirectService: WiFi Direct not supported on iOS');
      return false;
    }

    return true;
  }

  /**
   * Check if WiFi Direct is available
   */
  async isWiFiDirectAvailable(): Promise<boolean> {
    try {
      // In a real implementation, this would check actual WiFi Direct availability
      // For now, we'll simulate availability on Android
      return Platform.OS === 'android';
    } catch (error) {
      console.error('WiFiDirectService: WiFi Direct check failed:', error);
      return false;
    }
  }

  /**
   * Start WiFi Direct peer discovery
   */
  async startDiscovery(callback: (device: MeshNode) => void): Promise<void> {
    if (this.isScanning) {
      return;
    }

    const hasPermissions = await this.requestPermissions();
    if (!hasPermissions) {
      throw new Error('WiFi Direct permissions not granted');
    }

    const isAvailable = await this.isWiFiDirectAvailable();
    if (!isAvailable) {
      throw new Error('WiFi Direct not available on this platform');
    }

    this.scanCallbacks.push(callback);
    this.isScanning = true;

    console.log('WiFiDirectService: Starting peer discovery');
    this.startDiscoveryLoop();
  }

  /**
   * Stop WiFi Direct discovery
   */
  async stopDiscovery(): Promise<void> {
    this.isScanning = false;
    this.scanCallbacks = [];

    if (this.scanTimeout) {
      clearTimeout(this.scanTimeout);
      this.scanTimeout = null;
    }

    console.log('WiFiDirectService: Stopped discovery');
  }

  /**
   * Start discovery loop with adaptive intervals
   */
  private startDiscoveryLoop(): void {
    if (!this.isScanning) return;

    this.performDiscovery();
    this.scheduleNextDiscovery();
  }

  /**
   * Schedule next discovery with adaptive timing
   */
  private scheduleNextDiscovery(): void {
    if (!this.isScanning) return;

    const baseInterval = this.config.scanInterval;
    const maxInterval = this.config.maxScanInterval;
    
    // Adaptive discovery based on energy saving mode
    let interval = baseInterval;
    if (this.config.energySavingMode) {
      // Increase interval if no new peers found recently
      const recentPeers = this.getRecentPeers(30000); // Last 30 seconds
      if (recentPeers.length === 0) {
        interval = Math.min(interval * 1.5, maxInterval);
      }
    }

    this.scanTimeout = setTimeout(() => {
      this.startDiscoveryLoop();
    }, interval);

    console.log(`WiFiDirectService: Next discovery in ${interval}ms`);
  }

  /**
   * Perform actual WiFi Direct peer discovery
   */
  private async performDiscovery(): Promise<void> {
    try {
      // Simulate WiFi Direct peer discovery
      const peers = await this.discoverWiFiDirectPeers();
      
      for (const peer of peers) {
        const meshNode = this.convertToMeshNode(peer);
        this.processDiscoveredPeer(meshNode);
      }

      console.log(`WiFiDirectService: Discovery completed, found ${peers.length} peers`);
    } catch (error) {
      console.error('WiFiDirectService: Discovery failed:', error);
    }
  }

  /**
   * Simulate WiFi Direct peer discovery
   */
  private async discoverWiFiDirectPeers(): Promise<WiFiDirectDevice[]> {
    // In a real implementation, this would use Android WiFi Direct APIs
    // For now, we'll simulate some peers
    const peers: WiFiDirectDevice[] = [];

    // Simulate discovering some peers
    if (Math.random() > 0.4) {
      peers.push({
        deviceName: `DNC_Peer_${Math.floor(Math.random() * 1000)}`,
        deviceAddress: `WIFI_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        isGroupOwner: Math.random() > 0.8,
        isGroupOwnerCapable: true,
        primaryDeviceType: 'DNC_DEVICE',
        secondaryDeviceType: 'MESH_NODE',
        wpsConfigMethodsSupported: 0x0008, // Push button
        deviceCapability: 0x0001, // Service Discovery
        groupCapability: 0x0001, // Group Formation
        status: 0 // Available
      });
    }

    return peers;
  }

  /**
   * Convert WiFi Direct device to MeshNode
   */
  private convertToMeshNode(device: WiFiDirectDevice): MeshNode {
    const signalStrength = this.calculateSignalStrength(device);
    const distance = this.calculateDistanceFromSignal(signalStrength);
    const deviceInfo: DeviceInfo = this.detectDeviceInfo(device);

    return {
      nodeId: device.deviceAddress,
      macAddress: device.deviceAddress,
      rssi: signalStrength,
      distance,
      lastSeen: Date.now(),
      protocol: 'WIFI_DIRECT',
      trustScore: 50, // Default trust score
      isRelay: device.isGroupOwnerCapable,
      publicKey: `WIFI_PUB_${device.deviceAddress}`,
      deviceInfo
    };
  }

  /**
   * Calculate signal strength from device capabilities
   */
  private calculateSignalStrength(device: WiFiDirectDevice): number {
    // Simulate signal strength based on device capabilities
    const baseStrength = -40; // Base signal strength
    const capabilityBonus = device.deviceCapability * 2;
    const groupBonus = device.isGroupOwner ? 10 : 0;
    
    return baseStrength - Math.random() * 40 + capabilityBonus + groupBonus;
  }

  /**
   * Calculate distance from signal strength
   */
  private calculateDistanceFromSignal(signalStrength: number): number {
    if (signalStrength === 0) {
      return -1.0;
    }

    // WiFi Direct typically has better range than BLE
    const txPower = -30; // dBm at 1 meter (higher than BLE)
    const n = 2.0; // Path loss exponent

    const ratio = txPower / signalStrength;
    if (ratio < 1.0) {
      return Math.pow(ratio, 10);
    } else {
      const accuracy = (0.89976) * Math.pow(ratio, 7.7095) + 0.111;
      return accuracy;
    }
  }

  /**
   * Detect device information from WiFi Direct device
   */
  private detectDeviceInfo(device: WiFiDirectDevice): DeviceInfo {
    // Try to detect platform from device name or type
    let platform: 'android' | 'ios' | 'windows' | 'macos' | 'linux' = 'android';
    
    if (device.deviceName) {
      const name = device.deviceName.toLowerCase();
      if (name.includes('windows')) {
        platform = 'windows';
      } else if (name.includes('mac')) {
        platform = 'macos';
      } else if (name.includes('linux')) {
        platform = 'linux';
      }
    }

    return {
      platform,
      version: `${Math.floor(Math.random() * 5) + 10}.${Math.floor(Math.random() * 10)}`,
      model: device.deviceName || `WiFi_${device.deviceAddress.substr(0, 8)}`
    };
  }

  /**
   * Process discovered peer
   */
  private processDiscoveredPeer(meshNode: MeshNode): void {
    const existingPeer = this.discoveredPeers.get(meshNode.nodeId);
    
    // Update or add peer
    this.discoveredPeers.set(meshNode.nodeId, {
      device: {
        deviceName: meshNode.deviceInfo?.model || 'Unknown',
        deviceAddress: meshNode.nodeId,
        isGroupOwner: false,
        isGroupOwnerCapable: meshNode.isRelay,
        primaryDeviceType: 'DNC_DEVICE',
        secondaryDeviceType: 'MESH_NODE',
        wpsConfigMethodsSupported: 0x0008,
        deviceCapability: 0x0001,
        groupCapability: 0x0001,
        status: 0
      },
      timestamp: Date.now(),
      signalStrength: meshNode.rssi
    });

    // Notify callbacks if this is a new or updated peer
    if (!existingPeer || existingPeer.signalStrength !== meshNode.rssi) {
      this.scanCallbacks.forEach(callback => {
        try {
          callback(meshNode);
        } catch (error) {
          console.error('WiFiDirectService: Callback error:', error);
        }
      });
    }
  }

  /**
   * Get recent peers
   */
  private getRecentPeers(maxAge: number): WiFiDirectScanResult[] {
    const now = Date.now();
    return Array.from(this.discoveredPeers.values()).filter(
      result => now - result.timestamp < maxAge
    );
  }

  /**
   * Get all discovered peers
   */
  getDiscoveredPeers(): MeshNode[] {
    return Array.from(this.discoveredPeers.values()).map(result => 
      this.convertToMeshNode(result.device)
    );
  }

  /**
   * Create a WiFi Direct group
   */
  async createGroup(groupName: string): Promise<boolean> {
    try {
      console.log(`WiFiDirectService: Creating group "${groupName}"`);
      
      // In a real implementation, this would create an actual WiFi Direct group
      // For now, simulate group creation
      const success = Math.random() > 0.1; // 90% success rate
      
      if (success) {
        this.currentGroup = {
          groupName,
          owner: {
            deviceName: 'Local Device',
            deviceAddress: 'LOCAL_DEVICE',
            isGroupOwner: true,
            isGroupOwnerCapable: true,
            primaryDeviceType: 'DNC_DEVICE',
            secondaryDeviceType: 'MESH_NODE',
            wpsConfigMethodsSupported: 0x0008,
            deviceCapability: 0x0001,
            groupCapability: 0x0001,
            status: 0
          },
          clients: [],
          isGroupOwner: true
        };
        
        console.log(`WiFiDirectService: Group "${groupName}" created successfully`);
      }
      
      return success;
    } catch (error) {
      console.error('WiFiDirectService: Group creation failed:', error);
      return false;
    }
  }

  /**
   * Join a WiFi Direct group
   */
  async joinGroup(deviceAddress: string): Promise<boolean> {
    try {
      console.log(`WiFiDirectService: Joining group with device ${deviceAddress}`);
      
      // In a real implementation, this would join an actual WiFi Direct group
      // For now, simulate joining
      const success = Math.random() > 0.2; // 80% success rate
      
      if (success) {
        console.log(`WiFiDirectService: Successfully joined group`);
      }
      
      return success;
    } catch (error) {
      console.error('WiFiDirectService: Group join failed:', error);
      return false;
    }
  }

  /**
   * Leave current group
   */
  async leaveGroup(): Promise<void> {
    try {
      console.log('WiFiDirectService: Leaving current group');
      
      // In a real implementation, this would leave the actual WiFi Direct group
      this.currentGroup = null;
      
      console.log('WiFiDirectService: Left group successfully');
    } catch (error) {
      console.error('WiFiDirectService: Group leave failed:', error);
    }
  }

  /**
   * Send data to group members
   */
  async sendDataToGroup(data: string): Promise<boolean> {
    try {
      if (!this.currentGroup) {
        throw new Error('No active group');
      }

      console.log(`WiFiDirectService: Sending data to group "${this.currentGroup.groupName}"`);
      
      // In a real implementation, this would send data via WiFi Direct
      // For now, simulate transmission
      const success = Math.random() > 0.1; // 90% success rate
      
      return success;
    } catch (error) {
      console.error('WiFiDirectService: Group send failed:', error);
      return false;
    }
  }

  /**
   * Get current group information
   */
  getCurrentGroup(): WiFiDirectGroup | null {
    return this.currentGroup;
  }

  /**
   * Get discovery status
   */
  getStatus(): {
    isScanning: boolean;
    discoveredPeers: number;
    lastDiscoveryTime: number;
    hasActiveGroup: boolean;
  } {
    const lastDiscoveryTime = this.discoveredPeers.size > 0 
      ? Math.max(...Array.from(this.discoveredPeers.values()).map(r => r.timestamp))
      : 0;

    return {
      isScanning: this.isScanning,
      discoveredPeers: this.discoveredPeers.size,
      lastDiscoveryTime,
      hasActiveGroup: this.currentGroup !== null
    };
  }

  /**
   * Clear old discovered peers
   */
  clearOldPeers(maxAge: number = 300000): void { // 5 minutes default
    const now = Date.now();
    for (const [peerId, result] of this.discoveredPeers.entries()) {
      if (now - result.timestamp > maxAge) {
        this.discoveredPeers.delete(peerId);
      }
    }
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<DNCConfig>): void {
    this.config = { ...this.config, ...newConfig };
    console.log('WiFiDirectService: Configuration updated');
  }
}