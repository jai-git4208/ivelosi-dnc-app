import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { NetworkStatus as NetworkStatusType } from '../../../shared/types/mesh';

interface NetworkStatusProps {
  status: NetworkStatusType;
  onPress?: () => void;
  showDetails?: boolean;
}

const { width: screenWidth } = Dimensions.get('window');

export const NetworkStatus: React.FC<NetworkStatusProps> = ({
  status,
  onPress,
  showDetails = false,
}) => {
  const [pulseAnim] = useState(new Animated.Value(1));
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    // Pulse animation for active connections
    if (status.activeConnections > 0) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();

      return () => pulse.stop();
    }
  }, [status.activeConnections]);

  const getStatusColor = (): string => {
    if (status.blockchainIntegrity && status.activeConnections > 0) {
      return '#4CAF50'; // Green - Good
    } else if (status.activeConnections > 0) {
      return '#FF9800'; // Orange - Warning
    } else {
      return '#F44336'; // Red - Poor
    }
  };

  const getStatusText = (): string => {
    if (status.blockchainIntegrity && status.activeConnections > 0) {
      return 'Connected';
    } else if (status.activeConnections > 0) {
      return 'Limited';
    } else {
      return 'Disconnected';
    }
  };

  const getBatteryColor = (): string => {
    if (status.batteryImpact < 2) {
      return '#4CAF50'; // Green - Low impact
    } else if (status.batteryImpact < 5) {
      return '#FF9800'; // Orange - Medium impact
    } else {
      return '#F44336'; // Red - High impact
    }
  };

  const getNetworkLoadColor = (): string => {
    if (status.networkLoad < 0.3) {
      return '#4CAF50'; // Green - Low load
    } else if (status.networkLoad < 0.7) {
      return '#FF9800'; // Orange - Medium load
    } else {
      return '#F44336'; // Red - High load
    }
  };

  const formatBatteryImpact = (impact: number): string => {
    return `${impact.toFixed(1)}%`;
  };

  const formatNetworkLoad = (load: number): string => {
    return `${(load * 100).toFixed(0)}%`;
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress || toggleExpanded}
      activeOpacity={0.8}
    >
      {/* Main Status Bar */}
      <View style={styles.mainStatus}>
        <View style={styles.statusIndicator}>
          <Animated.View
            style={[
              styles.statusDot,
              {
                backgroundColor: getStatusColor(),
                transform: [{ scale: pulseAnim }],
              },
            ]}
          />
          <Text style={styles.statusText}>{getStatusText()}</Text>
        </View>

        <View style={styles.connectionInfo}>
          <Text style={styles.connectionCount}>
            {status.activeConnections} nodes
          </Text>
          <Text style={styles.discoveredCount}>
            {status.totalNodesDiscovered} discovered
          </Text>
        </View>
      </View>

      {/* Expanded Details */}
      {isExpanded && (
        <View style={styles.detailsContainer}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Validated Nodes:</Text>
            <Text style={styles.detailValue}>{status.validatedNodes}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Blockchain:</Text>
            <Text
              style={[
                styles.detailValue,
                { color: status.blockchainIntegrity ? '#4CAF50' : '#F44336' }
              ]}
            >
              {status.blockchainIntegrity ? 'Valid' : 'Invalid'}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Network Load:</Text>
            <Text
              style={[
                styles.detailValue,
                { color: getNetworkLoadColor() }
              ]}
            >
              {formatNetworkLoad(status.networkLoad)}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Battery Impact:</Text>
            <Text
              style={[
                styles.detailValue,
                { color: getBatteryColor() }
              ]}
            >
              {formatBatteryImpact(status.batteryImpact)}
            </Text>
          </View>

          {/* Progress Bars */}
          <View style={styles.progressContainer}>
            <View style={styles.progressRow}>
              <Text style={styles.progressLabel}>Network Load</Text>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${status.networkLoad * 100}%`,
                      backgroundColor: getNetworkLoadColor(),
                    },
                  ]}
                />
              </View>
            </View>

            <View style={styles.progressRow}>
              <Text style={styles.progressLabel}>Battery Impact</Text>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min(status.batteryImpact * 10, 100)}%`,
                      backgroundColor: getBatteryColor(),
                    },
                  ]}
                />
              </View>
            </View>
          </View>
        </View>
      )}

      {/* Quick Stats (when not expanded) */}
      {!isExpanded && (
        <View style={styles.quickStats}>
          <View style={styles.quickStat}>
            <Text style={styles.quickStatValue}>{status.validatedNodes}</Text>
            <Text style={styles.quickStatLabel}>Valid</Text>
          </View>
          <View style={styles.quickStat}>
            <Text style={styles.quickStatValue}>
              {formatBatteryImpact(status.batteryImpact)}
            </Text>
            <Text style={styles.quickStatLabel}>Battery</Text>
          </View>
          <View style={styles.quickStat}>
            <Text style={styles.quickStatValue}>
              {formatNetworkLoad(status.networkLoad)}
            </Text>
            <Text style={styles.quickStatLabel}>Load</Text>
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 16,
    margin: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  mainStatus: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  connectionInfo: {
    alignItems: 'flex-end',
  },
  connectionCount: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  discoveredCount: {
    color: '#AAAAAA',
    fontSize: 12,
  },
  detailsContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#333333',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailLabel: {
    color: '#AAAAAA',
    fontSize: 14,
  },
  detailValue: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  progressContainer: {
    marginTop: 12,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    color: '#AAAAAA',
    fontSize: 12,
    width: 80,
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: '#333333',
    borderRadius: 2,
    marginLeft: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  quickStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#333333',
  },
  quickStat: {
    alignItems: 'center',
  },
  quickStatValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  quickStatLabel: {
    color: '#AAAAAA',
    fontSize: 10,
    marginTop: 2,
  },
});

export default NetworkStatus;
