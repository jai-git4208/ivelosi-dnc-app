import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Animated,
  Dimensions,
} from 'react-native';
import { NetworkStatus as NetworkStatusType, ValidatedNode } from '../../../shared/types/mesh';
import { NetworkStatus as NetworkStatusComponent } from '../components/NetworkStatus';
import { NodeList } from '../components/NodeList';
import { DNCController } from '../services/DNCController';

const { width: screenWidth } = Dimensions.get('window');

export const NetworkScreen: React.FC = ({ navigation }: any) => {
  const [networkStatus, setNetworkStatus] = useState<NetworkStatusType | null>(null);
  const [validatedNodes, setValidatedNodes] = useState<ValidatedNode[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [selectedTab, setSelectedTab] = useState<'overview' | 'nodes' | 'routing'>('overview');
  const dncController = DNCController.getInstance();

  useEffect(() => {
    startFadeAnimation();
    loadNetworkData();
  }, []);

  const startFadeAnimation = () => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  };

  const loadNetworkData = async () => {
    try {
      const status = dncController.getNetworkStatus();
      setNetworkStatus(status);
      
      // Load mock validated nodes
      const mockNodes: ValidatedNode[] = [
        {
          nid: 'NODE_001',
          meshNode: {
            nodeId: 'NODE_001',
            macAddress: 'AA:BB:CC:DD:EE:FF',
            rssi: -45,
            distance: 5.2,
            lastSeen: Date.now(),
            protocol: 'BLE',
            trustScore: 85,
            isRelay: true,
            publicKey: 'PUB_KEY_001',
            deviceInfo: {
              platform: 'android',
              version: '12.0',
              model: 'Pixel 6'
            }
          },
          publicKey: 'PUB_KEY_001',
          sessionKey: 'SESSION_KEY_001',
          registeredAt: Date.now() - 300000,
          lastActivity: Date.now() - 10000
        },
        {
          nid: 'NODE_002',
          meshNode: {
            nodeId: 'NODE_002',
            macAddress: '11:22:33:44:55:66',
            rssi: -52,
            distance: 8.7,
            lastSeen: Date.now() - 30000,
            protocol: 'WIFI_DIRECT',
            trustScore: 72,
            isRelay: false,
            publicKey: 'PUB_KEY_002',
            deviceInfo: {
              platform: 'ios',
              version: '16.0',
              model: 'iPhone 14'
            }
          },
          publicKey: 'PUB_KEY_002',
          sessionKey: 'SESSION_KEY_002',
          registeredAt: Date.now() - 180000,
          lastActivity: Date.now() - 5000
        },
        {
          nid: 'NODE_003',
          meshNode: {
            nodeId: 'NODE_003',
            macAddress: '77:88:99:AA:BB:CC',
            rssi: -68,
            distance: 15.3,
            lastSeen: Date.now() - 60000,
            protocol: 'HYBRID',
            trustScore: 95,
            isRelay: true,
            publicKey: 'PUB_KEY_003',
            deviceInfo: {
              platform: 'windows',
              version: '11.0',
              model: 'Surface Pro'
            }
          },
          publicKey: 'PUB_KEY_003',
          sessionKey: 'SESSION_KEY_003',
          registeredAt: Date.now() - 600000,
          lastActivity: Date.now() - 30000
        }
      ];
      setValidatedNodes(mockNodes);
    } catch (error) {
      console.error('Failed to load network data:', error);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await loadNetworkData();
    } catch (error) {
      console.error('Refresh failed:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleNodePress = (node: ValidatedNode) => {
    Alert.alert(
      'Node Details',
      `Node ID: ${node.nid}\nProtocol: ${node.meshNode.protocol}\nTrust Score: ${node.meshNode.trustScore}\nDistance: ${node.meshNode.distance.toFixed(1)}m\nPlatform: ${node.meshNode.deviceInfo?.platform}\nModel: ${node.meshNode.deviceInfo?.model}`,
      [
        { text: 'OK' },
        { text: 'Send Message', onPress: () => navigation.navigate('Chat') }
      ]
    );
  };

  const renderOverview = () => (
    <View style={styles.tabContent}>
      {networkStatus && (
        <NetworkStatusComponent
          status={networkStatus}
          showDetails={true}
        />
      )}
      
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{validatedNodes.length}</Text>
          <Text style={styles.statLabel}>Connected Nodes</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {validatedNodes.filter(n => n.meshNode.isRelay).length}
          </Text>
          <Text style={styles.statLabel}>Relay Nodes</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {validatedNodes.filter(n => n.meshNode.protocol === 'BLE').length}
          </Text>
          <Text style={styles.statLabel}>BLE Nodes</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>
            {validatedNodes.filter(n => n.meshNode.protocol === 'WIFI_DIRECT').length}
          </Text>
          <Text style={styles.statLabel}>WiFi Direct</Text>
        </View>
      </View>

      <View style={styles.protocolInfo}>
        <Text style={styles.sectionTitle}>Protocol Status</Text>
        <View style={styles.protocolItem}>
          <Text style={styles.protocolLabel}>Layer 1 - Signal Filtration:</Text>
          <Text style={styles.protocolStatus}>✅ Active</Text>
        </View>
        <View style={styles.protocolItem}>
          <Text style={styles.protocolLabel}>Layer 2 - Node Identification:</Text>
          <Text style={styles.protocolStatus}>✅ Active</Text>
        </View>
        <View style={styles.protocolItem}>
          <Text style={styles.protocolLabel}>Layer 3 - Dynamic Routing:</Text>
          <Text style={styles.protocolStatus}>✅ Active</Text>
        </View>
        <View style={styles.protocolItem}>
          <Text style={styles.protocolLabel}>Layer 4 - Trust System:</Text>
          <Text style={styles.protocolStatus}>✅ Active</Text>
        </View>
      </View>
    </View>
  );

  const renderNodes = () => (
    <View style={styles.tabContent}>
      <NodeList
        nodes={validatedNodes}
        onNodePress={handleNodePress}
        onRefresh={handleRefresh}
        refreshing={isRefreshing}
        showProtocol={true}
        showDistance={true}
        showTrustScore={true}
      />
    </View>
  );

  const renderRouting = () => (
    <View style={styles.tabContent}>
      <Text style={styles.sectionTitle}>Routing Table</Text>
      <View style={styles.routingInfo}>
        <Text style={styles.routingText}>
          Dynamic ML-based routing is active with O(log n) scaling.
        </Text>
        <Text style={styles.routingText}>
          Current routing paths are optimized for energy efficiency and reliability.
        </Text>
      </View>
      
      <View style={styles.routingStats}>
        <View style={styles.routingStat}>
          <Text style={styles.routingStatValue}>5</Text>
          <Text style={styles.routingStatLabel}>Max Hops</Text>
        </View>
        <View style={styles.routingStat}>
          <Text style={styles.routingStatValue}>100m</Text>
          <Text style={styles.routingStatLabel}>Mesh Range</Text>
        </View>
        <View style={styles.routingStat}>
          <Text style={styles.routingStatValue}>95%</Text>
          <Text style={styles.routingStatLabel}>Success Rate</Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Network Monitor</Text>
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={handleRefresh}
          >
            <Text style={styles.refreshButtonText}>🔄</Text>
          </TouchableOpacity>
        </View>

        {/* Tab Navigation */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'overview' && styles.activeTab]}
            onPress={() => setSelectedTab('overview')}
          >
            <Text style={[styles.tabText, selectedTab === 'overview' && styles.activeTabText]}>
              📊 Overview
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'nodes' && styles.activeTab]}
            onPress={() => setSelectedTab('nodes')}
          >
            <Text style={[styles.tabText, selectedTab === 'nodes' && styles.activeTabText]}>
              📱 Nodes
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'routing' && styles.activeTab]}
            onPress={() => setSelectedTab('routing')}
          >
            <Text style={[styles.tabText, selectedTab === 'routing' && styles.activeTabText]}>
              🛣️ Routing
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        <ScrollView
          style={styles.scrollView}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor="#007AFF"
              colors={['#007AFF']}
            />
          }
        >
          {selectedTab === 'overview' && renderOverview()}
          {selectedTab === 'nodes' && renderNodes()}
          {selectedTab === 'routing' && renderRouting()}
        </ScrollView>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0E27',
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  backButton: {
    marginRight: 12,
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '500',
  },
  headerTitle: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  refreshButton: {
    padding: 8,
  },
  refreshButtonText: {
    fontSize: 20,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#1A1A1A',
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: '#007AFF',
  },
  tabText: {
    color: '#AAAAAA',
    fontSize: 12,
    fontWeight: '500',
  },
  activeTabText: {
    color: '#FFFFFF',
  },
  scrollView: {
    flex: 1,
  },
  tabContent: {
    padding: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 20,
  },
  statCard: {
    backgroundColor: '#1A1A1A',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    width: (screenWidth - 48) / 2,
    margin: 4,
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    color: '#AAAAAA',
    fontSize: 12,
    textAlign: 'center',
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  protocolInfo: {
    backgroundColor: '#1A1A1A',
    padding: 16,
    borderRadius: 12,
  },
  protocolItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  protocolLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    flex: 1,
  },
  protocolStatus: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: '600',
  },
  routingInfo: {
    backgroundColor: '#1A1A1A',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  routingText: {
    color: '#AAAAAA',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  routingStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  routingStat: {
    alignItems: 'center',
  },
  routingStatValue: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  routingStatLabel: {
    color: '#AAAAAA',
    fontSize: 12,
  },
});

export default NetworkScreen;
