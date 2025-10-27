/**
 * Distance calculation utilities for DNC Protocol
 * Mobile-optimized distance and signal strength calculations
 */

import { Platform } from 'react-native';

export interface Location {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

export interface DistanceResult {
  distance: number; // in meters
  accuracy: number; // accuracy of calculation
  method: 'RSSI' | 'GPS' | 'HYBRID';
}

export interface SignalStrength {
  rssi: number; // dBm
  distance: number; // meters
  accuracy: number; // 0-1, higher is better
}

export class DistanceCalculator {
  private static instance: DistanceCalculator;
  private lastKnownLocation: Location | null = null;
  private locationHistory: Location[] = [];

  private constructor() {}

  static getInstance(): DistanceCalculator {
    if (!DistanceCalculator.instance) {
      DistanceCalculator.instance = new DistanceCalculator();
    }
    return DistanceCalculator.instance;
  }

  /**
   * Calculate distance from RSSI (Bluetooth/WiFi)
   */
  calculateDistanceFromRSSI(rssi: number, txPower: number = -59): DistanceResult {
    if (rssi === 0) {
      return {
        distance: -1,
        accuracy: 0,
        method: 'RSSI'
      };
    }

    // Free space path loss formula
    const ratio = txPower / rssi;
    let distance: number;

    if (ratio < 1.0) {
      distance = Math.pow(ratio, 10);
    } else {
      // More accurate calculation for close range
      const accuracy = (0.89976) * Math.pow(ratio, 7.7095) + 0.111;
      distance = accuracy;
    }

    // Calculate accuracy based on signal strength
    const accuracy = this.calculateRSSIAccuracy(rssi);

    return {
      distance: Math.max(0.1, distance), // Minimum 0.1 meters
      accuracy,
      method: 'RSSI'
    };
  }

  /**
   * Calculate accuracy of RSSI-based distance
   */
  private calculateRSSIAccuracy(rssi: number): number {
    // Stronger signals are more accurate
    if (rssi > -50) return 0.9;
    if (rssi > -60) return 0.8;
    if (rssi > -70) return 0.7;
    if (rssi > -80) return 0.6;
    if (rssi > -90) return 0.4;
    return 0.2;
  }

  /**
   * Calculate distance between two GPS coordinates
   */
  calculateDistanceFromGPS(lat1: number, lon1: number, lat2: number, lon2: number): DistanceResult {
    const R = 6371000; // Earth's radius in meters
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return {
      distance,
      accuracy: 0.95, // GPS is generally very accurate
      method: 'GPS'
    };
  }

  /**
   * Convert degrees to radians
   */
  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Calculate hybrid distance using both RSSI and GPS
   */
  calculateHybridDistance(
    rssi: number,
    gpsLat?: number,
    gpsLon?: number,
    targetLat?: number,
    targetLon?: number
  ): DistanceResult {
    const rssiResult = this.calculateDistanceFromRSSI(rssi);
    
    if (gpsLat && gpsLon && targetLat && targetLon) {
      const gpsResult = this.calculateDistanceFromGPS(gpsLat, gpsLon, targetLat, targetLon);
      
      // Weight the results based on accuracy
      const rssiWeight = rssiResult.accuracy;
      const gpsWeight = gpsResult.accuracy;
      const totalWeight = rssiWeight + gpsWeight;
      
      const weightedDistance = (rssiResult.distance * rssiWeight + gpsResult.distance * gpsWeight) / totalWeight;
      const combinedAccuracy = Math.min(rssiResult.accuracy, gpsResult.accuracy);
      
      return {
        distance: weightedDistance,
        accuracy: combinedAccuracy,
        method: 'HYBRID'
      };
    }
    
    return rssiResult;
  }

  /**
   * Estimate signal strength at given distance
   */
  estimateSignalStrength(distance: number, txPower: number = -59): SignalStrength {
    // Free space path loss formula (inverse)
    const pathLoss = 20 * Math.log10(distance) + 20 * Math.log10(2400) - 147.55; // 2.4GHz
    const rssi = txPower - pathLoss;
    
    const accuracy = this.calculateRSSIAccuracy(rssi);
    
    return {
      rssi: Math.max(-100, Math.min(-10, rssi)), // Clamp to realistic range
      distance,
      accuracy
    };
  }

  /**
   * Calculate distance with environmental factors
   */
  calculateDistanceWithEnvironment(
    rssi: number,
    txPower: number = -59,
    environment: 'indoor' | 'outdoor' | 'mixed' = 'mixed'
  ): DistanceResult {
    const baseResult = this.calculateDistanceFromRSSI(rssi, txPower);
    
    // Apply environment correction factors
    let correctionFactor = 1.0;
    
    switch (environment) {
      case 'indoor':
        correctionFactor = 1.5; // Indoor signals are more attenuated
        break;
      case 'outdoor':
        correctionFactor = 0.8; // Outdoor signals travel better
        break;
      case 'mixed':
        correctionFactor = 1.2; // Mixed environment
        break;
    }
    
    return {
      distance: baseResult.distance * correctionFactor,
      accuracy: baseResult.accuracy * 0.9, // Slightly less accurate due to environment
      method: baseResult.method
    };
  }

  /**
   * Get current location (simplified for mobile)
   */
  async getCurrentLocation(): Promise<Location | null> {
    try {
      // In production, use react-native-geolocation-service or similar
      // For now, simulate location
      const location: Location = {
        latitude: 37.7749 + (Math.random() - 0.5) * 0.01, // San Francisco area
        longitude: -122.4194 + (Math.random() - 0.5) * 0.01,
        accuracy: 5 + Math.random() * 10, // 5-15 meters accuracy
        timestamp: Date.now()
      };
      
      this.lastKnownLocation = location;
      this.locationHistory.push(location);
      
      // Keep only last 10 locations
      if (this.locationHistory.length > 10) {
        this.locationHistory = this.locationHistory.slice(-10);
      }
      
      return location;
    } catch (error) {
      console.error('DistanceCalculator: Failed to get location:', error);
      return null;
    }
  }

  /**
   * Calculate average distance from multiple measurements
   */
  calculateAverageDistance(measurements: number[]): DistanceResult {
    if (measurements.length === 0) {
      return {
        distance: -1,
        accuracy: 0,
        method: 'RSSI'
      };
    }
    
    // Remove outliers using IQR method
    const sorted = [...measurements].sort((a, b) => a - b);
    const q1 = sorted[Math.floor(sorted.length * 0.25)];
    const q3 = sorted[Math.floor(sorted.length * 0.75)];
    const iqr = q3 - q1;
    const lowerBound = q1 - 1.5 * iqr;
    const upperBound = q3 + 1.5 * iqr;
    
    const filtered = measurements.filter(d => d >= lowerBound && d <= upperBound);
    
    if (filtered.length === 0) {
      return {
        distance: measurements[0],
        accuracy: 0.3,
        method: 'RSSI'
      };
    }
    
    const average = filtered.reduce((sum, d) => sum + d, 0) / filtered.length;
    const variance = filtered.reduce((sum, d) => sum + Math.pow(d - average, 2), 0) / filtered.length;
    const standardDeviation = Math.sqrt(variance);
    const accuracy = Math.max(0.1, 1 - (standardDeviation / average));
    
    return {
      distance: average,
      accuracy,
      method: 'RSSI'
    };
  }

  /**
   * Check if two devices are within range
   */
  isWithinRange(
    distance: number,
    maxRange: number = 100,
    signalStrength?: number
  ): boolean {
    if (distance < 0) return false;
    
    // If signal strength is provided, use it as additional check
    if (signalStrength !== undefined) {
      const minSignalStrength = -90; // dBm
      if (signalStrength < minSignalStrength) return false;
    }
    
    return distance <= maxRange;
  }

  /**
   * Calculate network coverage area
   */
  calculateCoverageArea(devices: Array<{ distance: number; signalStrength: number }>): {
    coverageRadius: number;
    averageSignalStrength: number;
    coverageQuality: 'poor' | 'fair' | 'good' | 'excellent';
  } {
    if (devices.length === 0) {
      return {
        coverageRadius: 0,
        averageSignalStrength: -100,
        coverageQuality: 'poor'
      };
    }
    
    const maxDistance = Math.max(...devices.map(d => d.distance));
    const avgSignalStrength = devices.reduce((sum, d) => sum + d.signalStrength, 0) / devices.length;
    
    let coverageQuality: 'poor' | 'fair' | 'good' | 'excellent';
    if (avgSignalStrength > -50) coverageQuality = 'excellent';
    else if (avgSignalStrength > -60) coverageQuality = 'good';
    else if (avgSignalStrength > -70) coverageQuality = 'fair';
    else coverageQuality = 'poor';
    
    return {
      coverageRadius: maxDistance,
      averageSignalStrength: avgSignalStrength,
      coverageQuality
    };
  }

  /**
   * Get last known location
   */
  getLastKnownLocation(): Location | null {
    return this.lastKnownLocation;
  }

  /**
   * Get location history
   */
  getLocationHistory(): Location[] {
    return [...this.locationHistory];
  }

  /**
   * Clear location history
   */
  clearLocationHistory(): void {
    this.locationHistory = [];
    this.lastKnownLocation = null;
  }

  /**
   * Calculate distance between two mesh nodes
   */
  calculateNodeDistance(node1: { rssi: number; distance?: number }, node2: { rssi: number; distance?: number }): DistanceResult {
    // If both nodes have distance measurements, use average
    if (node1.distance && node2.distance) {
      return this.calculateAverageDistance([node1.distance, node2.distance]);
    }
    
    // Otherwise, use RSSI-based calculation
    const avgRSSI = (node1.rssi + node2.rssi) / 2;
    return this.calculateDistanceFromRSSI(avgRSSI);
  }
}
