import { MeshNode, DeviceInfo } from '../../types/mesh';
import { DNCConfig, DEFAULT_CONFIG } from './DNCProtocol';

export interface ScanResult {
  node: MeshNode;
  signalStrength: number;
  protocol: 'BLE' | 'WIFI_DIRECT' | 'HYBRID';
  timestamp: number;
}

export interface ScanFilter {
  minRSSI?: number;
  maxDistance?: number;
  protocols?: ('BLE' | 'WIFI_DIRECT')[];
  deviceTypes?: string[];
}

export class SignalScanner {
  private static instance: SignalScanner;
  private config: DNCConfig;
  private isScanning: boolean = false;
  private scanResults: Map<string, ScanResult> = new Map();
  private scanCallbacks: ((result: ScanResult) => void)[] = [];
  private scanInterval: NodeJS.Timeout | null = null;
  private adaptiveScanning: boolean = true;
  private lastScanTime: number = 0;
  private scanCount: number = 0;

  private constructor(config: DNCConfig = DEFAULT_CONFIG) {
    this.config = config;
  }

  static getInstance(config?: DNCConfig): SignalScanner {
    if (!SignalScanner.instance) {
      SignalScanner.instance = new SignalScanner(config);
    }
    return SignalScanner.instance;
  }

  /**
   * Start adaptive scanning with energy optimization
   */
  startScanning(callback: (result: ScanResult) => void): void {
    if (this.isScanning) {
      return;
    }

    this.scanCallbacks.push(callback);
    this.isScanning = true;
    this.startAdaptiveScanning();
    
    console.log('SignalScanner: Started adaptive scanning');
    console.log('Layer 1: Signal Filtration - Active');
  }

  /**
   * Stop scanning
   */
  stopScanning(): void {
    this.isScanning = false;
    this.scanCallbacks = [];
    
    if (this.scanInterval) {
      clearInterval(this.scanInterval);
      this.scanInterval = null;
    }

    console.log('SignalScanner: Stopped scanning');
  }

  /**
   * Start adaptive scanning with logarithmic scaling
   */
  private startAdaptiveScanning(): void {
    if (!this.isScanning) return;

    const performScan = () => {
      if (!this.isScanning) return;

      this.performScan();
      this.scheduleNextScan();
    };

    // Initial scan
    performScan();
  }

  /**
   * Schedule next scan with adaptive interval
   */
  private scheduleNextScan(): void {
    if (!this.isScanning) return;

    const baseInterval = this.config.scanInterval;
    const maxInterval = this.config.maxScanInterval;
    
    // Logarithmic scaling: O(log n) where n is scan count
    const adaptiveInterval = Math.min(
      baseInterval * Math.log2(this.scanCount + 2),
      maxInterval
    );

    // Energy saving mode: increase interval when no new devices found
    const energyMultiplier = this.adaptiveScanning ? this.getEnergyMultiplier() : 1;
    const finalInterval = adaptiveInterval * energyMultiplier;

    this.scanInterval = setTimeout(() => {
      this.scheduleNextScan();
    }, finalInterval);

    console.log(`SignalScanner: Next scan in ${finalInterval}ms (adaptive: ${this.adaptiveScanning})`);
  }

  /**
   * Calculate energy saving multiplier
   */
  private getEnergyMultiplier(): number {
    const recentResults = this.getRecentScanResults(30000); // Last 30 seconds
    const newDevicesFound = recentResults.filter(r => 
      Date.now() - r.timestamp < 10000 // New in last 10 seconds
    ).length;

    // If no new devices found, increase interval
    if (newDevicesFound === 0) {
      return 2.0; // Double the interval
    } else if (newDevicesFound < 2) {
      return 1.5; // 50% increase
    } else {
      return 1.0; // Normal interval
    }
  }

  /**
   * Perform actual scan
   */
  private async performScan(): Promise<void> {
    this.scanCount++;
    this.lastScanTime = Date.now();

    try {
      // Simulate device discovery
      const discoveredDevices = await this.discoverDevices();
      
      for (const device of discoveredDevices) {
        const scanResult: ScanResult = {
          node: device,
          signalStrength: device.rssi,
          protocol: device.protocol,
          timestamp: Date.now()
        };

        // Apply signal filtration
        if (this.passesSignalFilter(scanResult)) {
          this.processScanResult(scanResult);
        }
      }

      console.log(`SignalScanner: Scan ${this.scanCount} completed, found ${discoveredDevices.length} devices`);
    } catch (error) {
      console.error('SignalScanner: Scan failed:', error);
    }
  }

  /**
   * Simulate device discovery (platform-specific implementation)
   */
  private async discoverDevices(): Promise<MeshNode[]> {
    // This would be implemented differently for each platform
    // For now, simulate some devices
    const devices: MeshNode[] = [];

    // Simulate BLE devices
    if (Math.random() > 0.3) {
      devices.push(this.createSimulatedDevice('BLE'));
    }

    // Simulate WiFi Direct devices
    if (Math.random() > 0.4) {
      devices.push(this.createSimulatedDevice('WIFI_DIRECT'));
    }

    // Simulate hybrid devices
    if (Math.random() > 0.7) {
      devices.push(this.createSimulatedDevice('HYBRID'));
    }

    return devices;
  }

  /**
   * Create simulated device for testing
   */
  private createSimulatedDevice(protocol: 'BLE' | 'WIFI_DIRECT' | 'HYBRID'): MeshNode {
    const deviceId = `${protocol}_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    const rssi = -30 - Math.random() * 70; // -30 to -100 dBm
    const distance = this.calculateDistanceFromRSSI(rssi);

    return {
      nodeId: deviceId,
      macAddress: this.generateMACAddress(),
      rssi,
      distance,
      lastSeen: Date.now(),
      protocol,
      trustScore: 50,
      isRelay: Math.random() > 0.7,
      publicKey: `PUB_${deviceId}`,
      deviceInfo: this.generateDeviceInfo()
    };
  }

  /**
   * Calculate distance from RSSI
   */
  private calculateDistanceFromRSSI(rssi: number): number {
    // Simplified distance calculation
    // Real implementation would use more accurate formulas
    const txPower = -59; // dBm at 1 meter
    const n = 2.0; // Path loss exponent
    
    if (rssi === 0) {
      return -1.0;
    }

    const ratio = txPower / rssi;
    if (ratio < 1.0) {
      return Math.pow(ratio, 10);
    } else {
      const accuracy = (0.89976) * Math.pow(ratio, 7.7095) + 0.111;
      return accuracy;
    }
  }

  /**
   * Generate random MAC address
   */
  private generateMACAddress(): string {
    const hex = '0123456789ABCDEF';
    let mac = '';
    for (let i = 0; i < 6; i++) {
      if (i > 0) mac += ':';
      mac += hex[Math.floor(Math.random() * 16)];
      mac += hex[Math.floor(Math.random() * 16)];
    }
    return mac;
  }

  /**
   * Generate device info
   */
  private generateDeviceInfo(): DeviceInfo {
    const platforms: Array<'android' | 'ios' | 'windows' | 'macos' | 'linux'> = 
      ['android', 'ios', 'windows', 'macos', 'linux'];
    
    return {
      platform: platforms[Math.floor(Math.random() * platforms.length)],
      version: `${Math.floor(Math.random() * 5) + 10}.${Math.floor(Math.random() * 10)}`,
      model: `Device_${Math.floor(Math.random() * 1000)}`
    };
  }

  /**
   * Apply signal filtration
   */
  private passesSignalFilter(result: ScanResult): boolean {
    const { node, signalStrength } = result;

    // Filter by signal strength
    if (signalStrength < -90) {
      return false; // Too weak
    }

    // Filter by distance
    if (node.distance > this.config.meshRange) {
      return false; // Too far
    }

    // Filter by protocol if specified
    if (this.config.energySavingMode && node.protocol === 'WIFI_DIRECT') {
      // Prefer BLE in energy saving mode
      return signalStrength > -70;
    }

    return true;
  }

  /**
   * Process scan result
   */
  private processScanResult(result: ScanResult): void {
    const existingResult = this.scanResults.get(result.node.nodeId);
    
    // Update or add result
    this.scanResults.set(result.node.nodeId, result);

    // Notify callbacks if this is a new or updated device
    if (!existingResult || existingResult.signalStrength !== result.signalStrength) {
      this.scanCallbacks.forEach(callback => {
        try {
          callback(result);
        } catch (error) {
          console.error('SignalScanner: Callback error:', error);
        }
      });
    }
  }

  /**
   * Get recent scan results
   */
  private getRecentScanResults(maxAge: number): ScanResult[] {
    const now = Date.now();
    return Array.from(this.scanResults.values()).filter(
      result => now - result.timestamp < maxAge
    );
  }

  /**
   * Get all scan results
   */
  getAllScanResults(): ScanResult[] {
    return Array.from(this.scanResults.values());
  }

  /**
   * Get scan results by protocol
   */
  getScanResultsByProtocol(protocol: 'BLE' | 'WIFI_DIRECT' | 'HYBRID'): ScanResult[] {
    return Array.from(this.scanResults.values()).filter(
      result => result.protocol === protocol
    );
  }

  /**
   * Clear old scan results
   */
  clearOldResults(maxAge: number = 300000): void { // 5 minutes default
    const now = Date.now();
    for (const [nodeId, result] of this.scanResults.entries()) {
      if (now - result.timestamp > maxAge) {
        this.scanResults.delete(nodeId);
      }
    }
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<DNCConfig>): void {
    this.config = { ...this.config, ...newConfig };
    console.log('SignalScanner: Configuration updated');
  }

  /**
   * Get scanning status
   */
  getStatus(): {
    isScanning: boolean;
    scanCount: number;
    lastScanTime: number;
    activeDevices: number;
    adaptiveScanning: boolean;
  } {
    return {
      isScanning: this.isScanning,
      scanCount: this.scanCount,
      lastScanTime: this.lastScanTime,
      activeDevices: this.scanResults.size,
      adaptiveScanning: this.adaptiveScanning
    };
  }

  /**
   * Enable/disable adaptive scanning
   */
  setAdaptiveScanning(enabled: boolean): void {
    this.adaptiveScanning = enabled;
    console.log(`SignalScanner: Adaptive scanning ${enabled ? 'enabled' : 'disabled'}`);
  }

  /**
   * Force immediate scan
   */
  forceScan(): void {
    if (this.isScanning) {
      this.performScan();
    }
  }
}
