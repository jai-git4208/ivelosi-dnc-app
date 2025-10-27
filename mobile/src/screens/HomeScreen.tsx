import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
  Animated,
} from 'react-native';
import { DNCController } from '../services/DNCController';
import { NetworkStatus } from '../../../shared/types/messages';
import { NetworkStatus as NetworkStatusComponent } from '../components/NetworkStatus';
import { NodeList } from '../components/NodeList';
import { ValidatedNode } from '../../../shared/types/mesh';

export const HomeScreen: React.FC = ({ navigation }: any) => {
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [validatedNodes, setValidatedNodes] = useState<ValidatedNode[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const dncController = DNCController.getInstance();

  useEffect(() => {
    initializeNetwork();
    startFadeAnimation();

    const interval = setInterval(() => {
      if (isActive) {
        updateNetworkStatus();
        updateValidatedNodes();
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [isActive]);

  const startFadeAnimation = () => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  };

  const initializeNetwork = async () => {
    try {
      await dncController.initialize();
      setIsActive(true);
      updateNetworkStatus();
    } catch (error) {
      console.error('Network initialization failed:', error);
    }
  };

  const updateNetworkStatus = () => {
    const status = dncController.getNetworkStatus();
    setNetworkStatus(status);
  };

  const updateValidatedNodes = () => {
    // This would be implemented to get validated nodes from DNCController
    // For now, we'll simulate some nodes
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
      }
    ];
    setValidatedNodes(mockNodes);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      updateNetworkStatus();
      updateValidatedNodes();
    } catch (error) {
      console.error('Refresh failed:', error);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleNodePress = (node: ValidatedNode) => {
    Alert.alert(
      'Node Details',
      `Node ID: ${node.nid}\nProtocol: ${node.meshNode.protocol}\nTrust Score: ${node.meshNode.trustScore}\nDistance: ${node.meshNode.distance.toFixed(1)}m`,
      [{ text: 'OK' }]
    );
  };

  const handleShutdown = async () => {
    Alert.alert(
      'Shutdown Network',
      'Are you sure you want to shutdown the DNC network?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Shutdown',
          style: 'destructive',
          onPress: async () => {
            await dncController.shutdown();
            setIsActive(false);
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <View style={styles.header}>
          <Text style={styles.title}>Ivelosi DNC</Text>
          <Text style={styles.subtitle}>Decentralized Network Communication</Text>
          <View style={styles.statusIndicator}>
            <View style={[styles.statusDot, { backgroundColor: isActive ? '#4CAF50' : '#F44336' }]} />
            <Text style={styles.statusText}>
              {isActive ? 'Network Active' : 'Network Inactive'}
            </Text>
          </View>
        </View>

        {networkStatus && (
          <NetworkStatusComponent
            status={networkStatus}
            onPress={() => navigation.navigate('Network')}
            showDetails={true}
          />
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Connected Nodes</Text>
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

        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.button, styles.chatButton]}
            onPress={() => navigation.navigate('Chat')}
          >
            <Text style={styles.buttonText}>💬 Start Chatting</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.button, styles.networkButton]}
            onPress={() => navigation.navigate('Network')}
          >
            <Text style={styles.buttonText}>📡 View Network</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.button, styles.settingsButton]}
            onPress={() => navigation.navigate('Settings')}
          >
            <Text style={styles.buttonText}>⚙️ Settings</Text>
          </TouchableOpacity>

          {isActive && (
            <TouchableOpacity 
              style={[styles.button, styles.shutdownButton]}
              onPress={handleShutdown}
            >
              <Text style={styles.buttonText}>🛑 Shutdown Network</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            4-Layer DNC Protocol Active
          </Text>
          <Text style={styles.footerSubtext}>
            Energy Savings: 60-80% • Logarithmic Scaling O(log n)
          </Text>
        </View>
      </Animated.View>
    </View>
  );
};

const StatusCard: React.FC<{ label: string; value: any; color: string }> = ({
  label,
  value,
  color
}) => (
  <View style={[styles.statusCard, { borderLeftColor: color }]}>
    <Text style={styles.statusLabel}>{label}</Text>
    <Text style={[styles.statusValue, { color }]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0E27',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  header: {
    marginTop: 40,
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#8B8FA8',
    marginBottom: 10,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '500',
  },
  section: {
    flex: 1,
    marginTop: 20,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  buttonContainer: {
    marginTop: 20,
  },
  button: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  chatButton: {
    backgroundColor: '#4CAF50',
  },
  networkButton: {
    backgroundColor: '#2196F3',
  },
  settingsButton: {
    backgroundColor: '#9C27B0',
  },
  shutdownButton: {
    backgroundColor: '#F44336',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  footer: {
    marginTop: 20,
    alignItems: 'center',
    paddingBottom: 20,
  },
  footerText: {
    color: '#8B8FA8',
    fontSize: 12,
    fontWeight: '600',
  },
  footerSubtext: {
    color: '#6B6F85',
    fontSize: 10,
    marginTop: 4,
  },
});
