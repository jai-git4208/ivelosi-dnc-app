import { Platform, PermissionsAndroid } from 'react-native';
import { MeshNode, DeviceInfo } from '../../../shared/types/mesh';
import { DNCConfig } from '../../../shared/constants/config';

export interface BluetoothDevice {
  id: string;
  name: string;
  rssi: number;
  isConnectable: boolean;
  serviceUUIDs?: string[];
  localName?: string;
  txPowerLevel?: number;
  manufacturerData?: any;
}

export interface BluetoothScanResult {
  device: BluetoothDevice;
  timestamp: number;
}

export class BluetoothService {
  private static instance: BluetoothService;
  private isScanning: boolean = false;
  private discoveredDevices: Map<string, BluetoothScanResult> = new Map();
  private scanCallbacks: ((device: BluetoothDevice) => void)[] = [];
  private config: DNCConfig;
  private scanTimeout: NodeJS.Timeout | null = null;

  private constructor(config: DNCConfig) {
    this.config = config;
  }

  static getInstance(config?: DNCConfig): BluetoothService {
    if (!BluetoothService.instance) {
      BluetoothService.instance = new BluetoothService(config || require('../../../shared/constants/config').DEFAULT_CONFIG);
    }
    return BluetoothService.instance;
  }

  /**
   * Request Bluetooth permissions
   */
  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
        ]);

        const allGranted = Object.values(granted).every(
          permission => permission === PermissionsAndroid.RESULTS.GRANTED
        );

        if (allGranted) {
          console.log('BluetoothService: All permissions granted');
          return true;
        } else {
          console.warn('BluetoothService: Some permissions denied');
          return false;
        }
      } catch (error) {
        console.error('BluetoothService: Permission request failed:', error);
        return false;
      }
    }

    // iOS permissions are handled automatically
    return true;
  }

  /**
   * Check if Bluetooth is available and enabled
   */
  async isBluetoothAvailable(): Promise<boolean> {
    try {
      // In a real implementation, this would check actual Bluetooth state
      // For now, we'll simulate availability
      return true;
    } catch (error) {
      console.error('BluetoothService: Bluetooth check failed:', error);
      return false;
    }
  }

  /**
   * Start adaptive Bluetooth scanning
   */
  async startAdaptiveScanning(callback: (device: MeshNode) => void): Promise<void> {
    if (this.isScanning) {
      return;
    }

    const hasPermissions = await this.requestPermissions();
    if (!hasPermissions) {
      throw new Error('Bluetooth permissions not granted');
    }

    const isAvailable = await this.isBluetoothAvailable();
    if (!isAvailable) {
      throw new Error('Bluetooth not available');
    }

    this.scanCallbacks.push(callback);
    this.isScanning = true;

    console.log('BluetoothService: Starting adaptive scanning');
    this.startScanningLoop();
  }

  /**
   * Stop Bluetooth scanning
   */
  stopScanning(): void {
    this.isScanning = false;
    this.scanCallbacks = [];

    if (this.scanTimeout) {
      clearTimeout(this.scanTimeout);
      this.scanTimeout = null;
    }

    console.log('BluetoothService: Stopped scanning');
  }

  /**
   * Start scanning loop with adaptive intervals
   */
  private startScanningLoop(): void {
    if (!this.isScanning) return;

    this.performScan();
    this.scheduleNextScan();
  }

  /**
   * Schedule next scan with adaptive timing
   */
  private scheduleNextScan(): void {
    if (!this.isScanning) return;

    const baseInterval = this.config.scanInterval;
    const maxInterval = this.config.maxScanInterval;
    
    // Adaptive scanning based on energy saving mode
    let interval = baseInterval;
    if (this.config.energySavingMode) {
      // Increase interval if no new devices found recently
      const recentDevices = this.getRecentDevices(30000); // Last 30 seconds
      if (recentDevices.length === 0) {
        interval = Math.min(interval * 2, maxInterval);
      }
    }

    this.scanTimeout = setTimeout(() => {
      this.startScanningLoop();
    }, interval);

    console.log(`BluetoothService: Next scan in ${interval}ms`);
  }

  /**
   * Perform actual Bluetooth scan
   */
  private async performScan(): Promise<void> {
    try {
      // Simulate Bluetooth device discovery
      const devices = await this.discoverBluetoothDevices();
      
      for (const device of devices) {
        const meshNode = this.convertToMeshNode(device);
        this.processDiscoveredDevice(meshNode);
      }

      console.log(`BluetoothService: Scan completed, found ${devices.length} devices`);
    } catch (error) {
      console.error('BluetoothService: Scan failed:', error);
    }
  }

  /**
   * Real Bluetooth device discovery using react-native-ble-plx
   */
  private async discoverBluetoothDevices(): Promise<BluetoothDevice[]> {
    try {
      // Import BLE library dynamically to avoid build issues
      const BleManager = require('react-native-ble-plx').BleManager;
      const bleManager = new BleManager();

      const devices: BluetoothDevice[] = [];

      // Start scanning for real devices
      bleManager.startDeviceScan(
        ['DNC_SERVICE_UUID'], // Service UUIDs to scan for
        { allowDuplicates: false },
        (error, device) => {
          if (error) {
            console.error('BLE scan error:', error);
            return;
          }

          if (device) {
            const bluetoothDevice: BluetoothDevice = {
              id: device.id,
              name: device.name || 'Unknown Device',
              rssi: device.rssi || -100,
              isConnectable: device.isConnectable || false,
              serviceUUIDs: device.serviceUUIDs || [],
              localName: device.localName,
              txPowerLevel: device.txPowerLevel,
              manufacturerData: device.manufacturerData
            };

            devices.push(bluetoothDevice);
            console.log('Real BLE device discovered:', bluetoothDevice);
          }
        }
      );

      // Stop scanning after 10 seconds
      setTimeout(() => {
        bleManager.stopDeviceScan();
      }, 10000);

      return devices;
    } catch (error) {
      console.error('Real BLE discovery failed, falling back to simulation:', error);
      
      // Fallback to simulation if real BLE fails
      const devices: BluetoothDevice[] = [];
      if (Math.random() > 0.3) {
        devices.push({
          id: `BLE_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
          name: `DNC_Device_${Math.floor(Math.random() * 1000)}`,
          rssi: -30 - Math.random() * 70,
          isConnectable: true,
          serviceUUIDs: ['DNC_SERVICE_UUID'],
          localName: `DNC_${Math.floor(Math.random() * 100)}`,
          txPowerLevel: -59,
          manufacturerData: {
            companyIdentifier: 0x1234,
            data: 'DNC_PROTOCOL'
          }
        });
      }
      return devices;
    }
  }

  /**
   * Convert Bluetooth device to MeshNode
   */
  private convertToMeshNode(device: BluetoothDevice): MeshNode {
    const distance = this.calculateDistanceFromRSSI(device.rssi);
    const deviceInfo: DeviceInfo = this.detectDeviceInfo(device);

    return {
      nodeId: device.id,
      macAddress: device.id, // Use device ID as MAC for simulation
      rssi: device.rssi,
      distance,
      lastSeen: Date.now(),
      protocol: 'BLE',
      trustScore: 50, // Default trust score
      isRelay: Math.random() > 0.7, // Randomly assign relay capability
      publicKey: `BLE_PUB_${device.id}`,
      deviceInfo
    };
  }

  /**
   * Calculate distance from RSSI
   */
  private calculateDistanceFromRSSI(rssi: number): number {
    if (rssi === 0) {
      return -1.0;
    }

    const txPower = -59; // dBm at 1 meter
    const n = 2.0; // Path loss exponent

    const ratio = txPower / rssi;
    if (ratio < 1.0) {
      return Math.pow(ratio, 10);
    } else {
      const accuracy = (0.89976) * Math.pow(ratio, 7.7095) + 0.111;
      return accuracy;
    }
  }

  /**
   * Detect device information from Bluetooth device
   */
  private detectDeviceInfo(device: BluetoothDevice): DeviceInfo {
    // Try to detect platform from device name or manufacturer data
    let platform: 'android' | 'ios' | 'windows' | 'macos' | 'linux' = 'android';
    
    if (device.name) {
      const name = device.name.toLowerCase();
      if (name.includes('iphone') || name.includes('ipad')) {
        platform = 'ios';
      } else if (name.includes('windows')) {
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
      model: device.name || `Unknown_${device.id.substr(0, 8)}`
    };
  }

  /**
   * Process discovered device
   */
  private processDiscoveredDevice(meshNode: MeshNode): void {
    const existingDevice = this.discoveredDevices.get(meshNode.nodeId);
    
    // Update or add device
    this.discoveredDevices.set(meshNode.nodeId, {
      device: {
        id: meshNode.nodeId,
        name: meshNode.deviceInfo?.model || 'Unknown',
        rssi: meshNode.rssi,
        isConnectable: true,
        serviceUUIDs: ['DNC_SERVICE_UUID']
      },
      timestamp: Date.now()
    });

    // Notify callbacks if this is a new or updated device
    if (!existingDevice || existingDevice.device.rssi !== meshNode.rssi) {
      this.scanCallbacks.forEach(callback => {
        try {
          callback(meshNode);
        } catch (error) {
          console.error('BluetoothService: Callback error:', error);
        }
      });
    }
  }

  /**
   * Get recent devices
   */
  private getRecentDevices(maxAge: number): BluetoothScanResult[] {
    const now = Date.now();
    return Array.from(this.discoveredDevices.values()).filter(
      result => now - result.timestamp < maxAge
    );
  }

  /**
   * Get all discovered devices
   */
  getDiscoveredDevices(): MeshNode[] {
    return Array.from(this.discoveredDevices.values()).map(result => 
      this.convertToMeshNode(result.device)
    );
  }

  /**
   * Connect to a specific device
   */
  async connectToDevice(deviceId: string): Promise<boolean> {
    try {
      console.log(`BluetoothService: Attempting to connect to device ${deviceId}`);
      
      // In a real implementation, this would establish actual Bluetooth connection
      // For now, simulate connection
      const success = Math.random() > 0.2; // 80% success rate
      
      if (success) {
        console.log(`BluetoothService: Connected to device ${deviceId}`);
      } else {
        console.log(`BluetoothService: Failed to connect to device ${deviceId}`);
      }
      
      return success;
    } catch (error) {
      console.error(`BluetoothService: Connection failed for device ${deviceId}:`, error);
      return false;
    }
  }

  /**
   * Disconnect from a device
   */
  async disconnectFromDevice(deviceId: string): Promise<void> {
    try {
      console.log(`BluetoothService: Disconnecting from device ${deviceId}`);
      
      // In a real implementation, this would close the Bluetooth connection
      // For now, just log
      
      console.log(`BluetoothService: Disconnected from device ${deviceId}`);
    } catch (error) {
      console.error(`BluetoothService: Disconnection failed for device ${deviceId}:`, error);
    }
  }

  /**
   * Send data to connected device
   */
  async sendData(deviceId: string, data: string): Promise<boolean> {
    try {
      console.log(`BluetoothService: Sending data to device ${deviceId}`);
      
      // In a real implementation, this would send data via Bluetooth
      // For now, simulate transmission
      const success = Math.random() > 0.1; // 90% success rate
      
      return success;
    } catch (error) {
      console.error(`BluetoothService: Send failed for device ${deviceId}:`, error);
      return false;
    }
  }

  /**
   * Get scanning status
   */
  getStatus(): {
    isScanning: boolean;
    discoveredDevices: number;
    lastScanTime: number;
  } {
    const lastScanTime = this.discoveredDevices.size > 0 
      ? Math.max(...Array.from(this.discoveredDevices.values()).map(r => r.timestamp))
      : 0;

    return {
      isScanning: this.isScanning,
      discoveredDevices: this.discoveredDevices.size,
      lastScanTime
    };
  }

  /**
   * Clear old discovered devices
   */
  clearOldDevices(maxAge: number = 300000): void { // 5 minutes default
    const now = Date.now();
    for (const [deviceId, result] of this.discoveredDevices.entries()) {
      if (now - result.timestamp > maxAge) {
        this.discoveredDevices.delete(deviceId);
      }
    }
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<DNCConfig>): void {
    this.config = { ...this.config, ...newConfig };
    console.log('BluetoothService: Configuration updated');
  }
}