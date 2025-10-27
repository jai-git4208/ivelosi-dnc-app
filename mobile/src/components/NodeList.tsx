import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Animated,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { MeshNode, ValidatedNode } from '../../../shared/types/mesh';

interface NodeListProps {
  nodes: ValidatedNode[];
  onNodePress?: (node: ValidatedNode) => void;
  onRefresh?: () => void;
  refreshing?: boolean;
  showProtocol?: boolean;
  showDistance?: boolean;
  showTrustScore?: boolean;
}

const { width: screenWidth } = Dimensions.get('window');

export const NodeList: React.FC<NodeListProps> = ({
  nodes,
  onNodePress,
  onRefresh,
  refreshing = false,
  showProtocol = true,
  showDistance = true,
  showTrustScore = true,
}) => {
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  const getProtocolIcon = (protocol: string): string => {
    switch (protocol) {
      case 'BLE':
        return '📶';
      case 'WIFI_DIRECT':
        return '📡';
      case 'HYBRID':
        return '🔄';
      default:
        return '📱';
    }
  };

  const getProtocolColor = (protocol: string): string => {
    switch (protocol) {
      case 'BLE':
        return '#2196F3';
      case 'WIFI_DIRECT':
        return '#4CAF50';
      case 'HYBRID':
        return '#FF9800';
      default:
        return '#9E9E9E';
    }
  };

  const getTrustScoreColor = (score: number): string => {
    if (score >= 80) return '#4CAF50'; // Green - Excellent
    if (score >= 60) return '#8BC34A'; // Light Green - Good
    if (score >= 40) return '#FF9800'; // Orange - Fair
    if (score >= 20) return '#FF5722'; // Deep Orange - Poor
    return '#F44336'; // Red - Very Poor
  };

  const getSignalStrengthColor = (rssi: number): string => {
    if (rssi > -50) return '#4CAF50'; // Green - Excellent
    if (rssi > -60) return '#8BC34A'; // Light Green - Good
    if (rssi > -70) return '#FF9800'; // Orange - Fair
    if (rssi > -80) return '#FF5722'; // Deep Orange - Poor
    return '#F44336'; // Red - Very Poor
  };

  const formatDistance = (distance: number): string => {
    if (distance < 0) return 'Unknown';
    if (distance < 1) return `${Math.round(distance * 100)}cm`;
    if (distance < 1000) return `${distance.toFixed(1)}m`;
    return `${(distance / 1000).toFixed(1)}km`;
  };

  const formatLastSeen = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp;

    if (diff < 60000) { // Less than 1 minute
      return 'Just now';
    } else if (diff < 3600000) { // Less than 1 hour
      const minutes = Math.floor(diff / 60000);
      return `${minutes}m ago`;
    } else if (diff < 86400000) { // Less than 1 day
      const hours = Math.floor(diff / 3600000);
      return `${hours}h ago`;
    } else {
      const days = Math.floor(diff / 86400000);
      return `${days}d ago`;
    }
  };

  const getPlatformIcon = (platform?: string): string => {
    switch (platform) {
      case 'android':
        return '🤖';
      case 'ios':
        return '🍎';
      case 'windows':
        return '🪟';
      case 'macos':
        return '💻';
      case 'linux':
        return '🐧';
      default:
        return '📱';
    }
  };

  const renderNode = ({ item, index }: { item: ValidatedNode; index: number }) => {
    const { meshNode } = item;
    const isRelay = meshNode.isRelay;

    return (
      <Animated.View
        style={[
          styles.nodeItem,
          { opacity: fadeAnim }
        ]}
      >
        <TouchableOpacity
          style={styles.nodeContent}
          onPress={() => onNodePress?.(item)}
          activeOpacity={0.7}
        >
          {/* Node Header */}
          <View style={styles.nodeHeader}>
            <View style={styles.nodeInfo}>
              <Text style={styles.nodeId} numberOfLines={1}>
                {meshNode.nodeId}
              </Text>
              <Text style={styles.nodeAddress} numberOfLines={1}>
                {meshNode.macAddress}
              </Text>
            </View>
            
            <View style={styles.nodeIcons}>
              {isRelay && (
                <View style={styles.relayBadge}>
                  <Text style={styles.relayText}>RELAY</Text>
                </View>
              )}
              <Text style={styles.platformIcon}>
                {getPlatformIcon(meshNode.deviceInfo?.platform)}
              </Text>
            </View>
          </View>

          {/* Node Details */}
          <View style={styles.nodeDetails}>
            {showProtocol && (
              <View style={styles.detailItem}>
                <Text style={styles.detailIcon}>
                  {getProtocolIcon(meshNode.protocol)}
                </Text>
                <Text
                  style={[
                    styles.detailText,
                    { color: getProtocolColor(meshNode.protocol) }
                  ]}
                >
                  {meshNode.protocol}
                </Text>
              </View>
            )}

            {showDistance && (
              <View style={styles.detailItem}>
                <Text style={styles.detailIcon}>📏</Text>
                <Text style={styles.detailText}>
                  {formatDistance(meshNode.distance)}
                </Text>
              </View>
            )}

            <View style={styles.detailItem}>
              <Text style={styles.detailIcon}>📶</Text>
              <Text
                style={[
                  styles.detailText,
                  { color: getSignalStrengthColor(meshNode.rssi) }
                ]}
              >
                {meshNode.rssi} dBm
              </Text>
            </View>

            {showTrustScore && (
              <View style={styles.detailItem}>
                <Text style={styles.detailIcon}>🛡️</Text>
                <Text
                  style={[
                    styles.detailText,
                    { color: getTrustScoreColor(meshNode.trustScore) }
                  ]}
                >
                  {meshNode.trustScore}
                </Text>
              </View>
            )}
          </View>

          {/* Node Footer */}
          <View style={styles.nodeFooter}>
            <Text style={styles.lastSeen}>
              Last seen: {formatLastSeen(meshNode.lastSeen)}
            </Text>
            <View style={styles.statusIndicator}>
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: meshNode.lastSeen > Date.now() - 300000
                      ? '#4CAF50' // Green - Active (last 5 minutes)
                      : '#FF9800' // Orange - Inactive
                  }
                ]}
              />
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>📡</Text>
      <Text style={styles.emptyTitle}>No Nodes Found</Text>
      <Text style={styles.emptySubtitle}>
        Start scanning to discover nearby devices
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={nodes}
        renderItem={renderNode}
        keyExtractor={(item) => item.nid}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#007AFF"
            colors={['#007AFF']}
          />
        }
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={nodes.length === 0 ? styles.emptyContainer : undefined}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0E27',
  },
  nodeItem: {
    marginHorizontal: 16,
    marginVertical: 4,
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  nodeContent: {
    padding: 16,
  },
  nodeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  nodeInfo: {
    flex: 1,
    marginRight: 8,
  },
  nodeId: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  nodeAddress: {
    color: '#AAAAAA',
    fontSize: 12,
  },
  nodeIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  relayBadge: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 8,
  },
  relayText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  platformIcon: {
    fontSize: 16,
  },
  nodeDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 4,
  },
  detailIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  detailText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  nodeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#333333',
  },
  lastSeen: {
    color: '#AAAAAA',
    fontSize: 11,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptySubtitle: {
    color: '#AAAAAA',
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 32,
  },
});

export default NodeList;
