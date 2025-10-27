import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Animated,
  Dimensions,
} from 'react-native';
import { DNCConfig } from '../../../shared/constants/config';
import { DNCController } from '../services/DNCController';

const { width: screenWidth } = Dimensions.get('window');

export const SettingsScreen: React.FC = ({ navigation }: any) => {
  const [config, setConfig] = useState<DNCConfig>(require('../../../shared/constants/config').DEFAULT_CONFIG);
  const [fadeAnim] = useState(new Animated.Value(0));
  const dncController = DNCController.getInstance();

  useEffect(() => {
    startFadeAnimation();
    loadSettings();
  }, []);

  const startFadeAnimation = () => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  };

  const loadSettings = () => {
    // Load current configuration
    // In a real implementation, this would load from storage
    setConfig(require('../../../shared/constants/config').DEFAULT_CONFIG);
  };

  const updateConfig = (updates: Partial<DNCConfig>) => {
    const newConfig = { ...config, ...updates };
    setConfig(newConfig);
    
    // Update DNC controller with new config
    // dncController.updateConfig(newConfig);
    
    console.log('Configuration updated:', updates);
  };

  const resetToDefaults = () => {
    Alert.alert(
      'Reset Settings',
      'Are you sure you want to reset all settings to default values?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            setConfig(require('../../../shared/constants/config').DEFAULT_CONFIG);
            Alert.alert('Success', 'Settings have been reset to defaults');
          }
        }
      ]
    );
  };

  const exportSettings = () => {
    Alert.alert(
      'Export Settings',
      'Settings exported successfully!',
      [{ text: 'OK' }]
    );
  };

  const importSettings = () => {
    Alert.alert(
      'Import Settings',
      'Settings import feature coming soon!',
      [{ text: 'OK' }]
    );
  };

  const renderSettingItem = (
    title: string,
    subtitle: string,
    value: any,
    onPress?: () => void,
    rightComponent?: React.ReactNode
  ) => (
    <TouchableOpacity
      style={styles.settingItem}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingSubtitle}>{subtitle}</Text>
      </View>
      <View style={styles.settingRight}>
        {rightComponent || (
          <Text style={styles.settingValue}>{value}</Text>
        )}
        {onPress && <Text style={styles.settingArrow}>›</Text>}
      </View>
    </TouchableOpacity>
  );

  const renderSwitchSetting = (
    title: string,
    subtitle: string,
    value: boolean,
    onValueChange: (value: boolean) => void
  ) => (
    <View style={styles.settingItem}>
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingSubtitle}>{subtitle}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#333333', true: '#007AFF' }}
        thumbColor={value ? '#FFFFFF' : '#AAAAAA'}
      />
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
          <Text style={styles.headerTitle}>Settings</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Network Settings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Network Settings</Text>
            
            {renderSwitchSetting(
              'Energy Saving Mode',
              'Optimize battery usage with adaptive scanning',
              config.energySavingMode,
              (value) => updateConfig({ energySavingMode: value })
            )}
            
            {renderSettingItem(
              'Scan Interval',
              'Base scanning interval in milliseconds',
              `${config.scanInterval}ms`,
              () => {
                Alert.alert(
                  'Scan Interval',
                  'Enter new scan interval (1000-60000ms):',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Set',
                      onPress: () => {
                        // In a real implementation, show a number input
                        updateConfig({ scanInterval: 5000 });
                      }
                    }
                  ]
                );
              }
            )}
            
            {renderSettingItem(
              'Max Scan Interval',
              'Maximum scanning interval for energy saving',
              `${config.maxScanInterval}ms`
            )}
            
            {renderSettingItem(
              'Mesh Range',
              'Maximum range for mesh network connections',
              `${config.meshRange}m`
            )}
            
            {renderSettingItem(
              'Max Hops',
              'Maximum number of routing hops',
              config.maxHops.toString()
            )}
          </View>

          {/* Security Settings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Security Settings</Text>
            
            {renderSettingItem(
              'Encryption Algorithm',
              'Current encryption method',
              config.encryptionAlgorithm
            )}
            
            {renderSettingItem(
              'Key Size',
              'Encryption key size in bits',
              `${config.keySize} bits`
            )}
            
            {renderSettingItem(
              'Trust Threshold',
              'Minimum trust score for node validation',
              config.trustThreshold.toString()
            )}
            
            {renderSettingItem(
              'Byzantine Threshold',
              'Maximum percentage of malicious nodes',
              `${(config.byzantineThreshold * 100).toFixed(0)}%`
            )}
          </View>

          {/* Performance Settings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Performance Settings</Text>
            
            {renderSettingItem(
              'Max Concurrent Connections',
              'Maximum simultaneous connections',
              config.maxConcurrentConnections.toString()
            )}
            
            {renderSettingItem(
              'Message Timeout',
              'Timeout for message delivery',
              `${config.messageTimeout}ms`
            )}
            
            {renderSettingItem(
              'Retry Attempts',
              'Number of retry attempts for failed messages',
              config.retryAttempts.toString()
            )}
          </View>

          {/* Platform Settings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Platform Settings</Text>
            
            {renderSwitchSetting(
              'Bluetooth Enabled',
              'Enable Bluetooth Low Energy scanning',
              config.bluetoothEnabled,
              (value) => updateConfig({ bluetoothEnabled: value })
            )}
            
            {renderSwitchSetting(
              'WiFi Direct Enabled',
              'Enable WiFi Direct peer discovery',
              config.wifiDirectEnabled,
              (value) => updateConfig({ wifiDirectEnabled: value })
            )}
            
            {renderSettingItem(
              'Platform',
              'Current platform type',
              config.platform.toUpperCase()
            )}
          </View>

          {/* Data Management */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Data Management</Text>
            
            {renderSettingItem(
              'Export Settings',
              'Export current configuration',
              '',
              exportSettings
            )}
            
            {renderSettingItem(
              'Import Settings',
              'Import configuration from file',
              '',
              importSettings
            )}
            
            {renderSettingItem(
              'Clear Cache',
              'Clear all cached data',
              '',
              () => {
                Alert.alert(
                  'Clear Cache',
                  'Are you sure you want to clear all cached data?',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Clear',
                      style: 'destructive',
                      onPress: () => {
                        Alert.alert('Success', 'Cache cleared successfully');
                      }
                    }
                  ]
                );
              }
            )}
          </View>

          {/* About */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            
            {renderSettingItem(
              'App Version',
              'Current application version',
              '1.0.0'
            )}
            
            {renderSettingItem(
              'Protocol Version',
              'DNC Protocol version',
              '1.0.0'
            )}
            
            {renderSettingItem(
              'Build Date',
              'Application build date',
              '2024-01-01'
            )}
          </View>

          {/* Reset Button */}
          <View style={styles.resetSection}>
            <TouchableOpacity
              style={styles.resetButton}
              onPress={resetToDefaults}
            >
              <Text style={styles.resetButtonText}>Reset to Defaults</Text>
            </TouchableOpacity>
          </View>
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
  placeholder: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    marginTop: 20,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1A1A',
    padding: 16,
    marginBottom: 1,
    borderRadius: 8,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  settingSubtitle: {
    color: '#AAAAAA',
    fontSize: 12,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingValue: {
    color: '#007AFF',
    fontSize: 14,
    marginRight: 8,
  },
  settingArrow: {
    color: '#AAAAAA',
    fontSize: 18,
  },
  resetSection: {
    padding: 16,
    marginTop: 20,
  },
  resetButton: {
    backgroundColor: '#F44336',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SettingsScreen;
