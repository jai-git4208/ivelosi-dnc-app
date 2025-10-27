import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // DNC Protocol methods
  initialize: () => ipcRenderer.invoke('dnc:initialize'),
  getStatus: () => ipcRenderer.invoke('dnc:getStatus'),
  sendMessage: (message: any) => ipcRenderer.invoke('dnc:sendMessage', message),
  
  // Bluetooth methods
  startBluetoothScan: () => ipcRenderer.invoke('bluetooth:startScan'),
  connectBluetooth: (deviceId: string) => ipcRenderer.invoke('bluetooth:connect', deviceId),
  sendBluetoothData: (deviceId: string, data: string) => ipcRenderer.invoke('bluetooth:sendData', deviceId, data),
  
  // Network methods
  startNetworkScan: () => ipcRenderer.invoke('network:startScan'),
  
  // Event listeners for real-time updates
  onBluetoothDeviceFound: (callback: (device: any) => void) => {
    ipcRenderer.on('bluetooth:deviceFound', (event, device) => callback(device));
  },
  onBluetoothDevicesUpdated: (callback: (devices: any[]) => void) => {
    ipcRenderer.on('bluetooth:devicesUpdated', (event, devices) => callback(devices));
  },
  onWifiNetworksUpdated: (callback: (networks: any[]) => void) => {
    ipcRenderer.on('wifi:networksUpdated', (event, networks) => callback(networks));
  },
  
  // System info
  getSystemInfo: () => ({
    platform: process.platform,
    arch: process.arch,
    version: process.version
  })
});
