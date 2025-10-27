import React, { useState, useEffect } from 'react';
import { DNCConfig } from '../../../shared/constants/config';

export const Settings: React.FC = () => {
  const [config, setConfig] = useState<DNCConfig>(require('../../../shared/constants/config').DEFAULT_CONFIG);
  const [activeSection, setActiveSection] = useState<'network' | 'security' | 'performance' | 'advanced'>('network');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = () => {
    // Load current configuration
    setConfig(require('../../../shared/constants/config').DEFAULT_CONFIG);
  };

  const updateConfig = (updates: Partial<DNCConfig>) => {
    const newConfig = { ...config, ...updates };
    setConfig(newConfig);
    console.log('Configuration updated:', updates);
  };

  const resetToDefaults = () => {
    if (confirm('Are you sure you want to reset all settings to default values?')) {
      setConfig(require('../../../shared/constants/config').DEFAULT_CONFIG);
      alert('Settings have been reset to defaults');
    }
  };

  const exportSettings = () => {
    const settingsData = JSON.stringify(config, null, 2);
    const blob = new Blob([settingsData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dnc-settings.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const importSettings = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const importedConfig = JSON.parse(e.target?.result as string);
            setConfig(importedConfig);
            alert('Settings imported successfully');
          } catch (error) {
            alert('Failed to import settings. Invalid file format.');
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const SettingItem: React.FC<{
    title: string;
    description: string;
    value: any;
    onChange?: (value: any) => void;
    type?: 'text' | 'number' | 'boolean' | 'select';
    options?: { value: any; label: string }[];
  }> = ({ title, description, value, onChange, type = 'text', options }) => (
    <div className="setting-item">
      <div className="setting-info">
        <div className="setting-title">{title}</div>
        <div className="setting-description">{description}</div>
      </div>
      <div className="setting-control">
        {type === 'boolean' ? (
          <label className="switch">
            <input
              type="checkbox"
              checked={value}
              onChange={(e) => onChange?.(e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        ) : type === 'select' ? (
          <select
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            className="setting-select"
          >
            {options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ) : (
          <input
            type={type}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            className="setting-input"
          />
        )}
      </div>
    </div>
  );

  const renderNetworkSettings = () => (
    <div className="settings-section">
      <h3>Network Configuration</h3>
      
      <SettingItem
        title="Energy Saving Mode"
        description="Optimize battery usage with adaptive scanning"
        value={config.energySavingMode}
        onChange={(value) => updateConfig({ energySavingMode: value })}
        type="boolean"
      />
      
      <SettingItem
        title="Scan Interval"
        description="Base scanning interval in milliseconds"
        value={config.scanInterval}
        onChange={(value) => updateConfig({ scanInterval: parseInt(value) })}
        type="number"
      />
      
      <SettingItem
        title="Max Scan Interval"
        description="Maximum scanning interval for energy saving"
        value={config.maxScanInterval}
        onChange={(value) => updateConfig({ maxScanInterval: parseInt(value) })}
        type="number"
      />
      
      <SettingItem
        title="Mesh Range"
        description="Maximum range for mesh network connections (meters)"
        value={config.meshRange}
        onChange={(value) => updateConfig({ meshRange: parseInt(value) })}
        type="number"
      />
      
      <SettingItem
        title="Max Hops"
        description="Maximum number of routing hops"
        value={config.maxHops}
        onChange={(value) => updateConfig({ maxHops: parseInt(value) })}
        type="number"
      />
      
      <SettingItem
        title="Byzantine Threshold"
        description="Maximum percentage of malicious nodes (0.0-1.0)"
        value={config.byzantineThreshold}
        onChange={(value) => updateConfig({ byzantineThreshold: parseFloat(value) })}
        type="number"
      />
    </div>
  );

  const renderSecuritySettings = () => (
    <div className="settings-section">
      <h3>Security Configuration</h3>
      
      <SettingItem
        title="Encryption Algorithm"
        description="Current encryption method"
        value={config.encryptionAlgorithm}
        onChange={(value) => updateConfig({ encryptionAlgorithm: value })}
        type="select"
        options={[
          { value: 'AES-GCM', label: 'AES-GCM' },
          { value: 'AES-CBC', label: 'AES-CBC' },
          { value: 'ChaCha20-Poly1305', label: 'ChaCha20-Poly1305' }
        ]}
      />
      
      <SettingItem
        title="Key Size"
        description="Encryption key size in bits"
        value={config.keySize}
        onChange={(value) => updateConfig({ keySize: parseInt(value) })}
        type="select"
        options={[
          { value: 128, label: '128 bits' },
          { value: 256, label: '256 bits' },
          { value: 512, label: '512 bits' }
        ]}
      />
      
      <SettingItem
        title="Trust Threshold"
        description="Minimum trust score for node validation"
        value={config.trustThreshold}
        onChange={(value) => updateConfig({ trustThreshold: parseInt(value) })}
        type="number"
      />
    </div>
  );

  const renderPerformanceSettings = () => (
    <div className="settings-section">
      <h3>Performance Configuration</h3>
      
      <SettingItem
        title="Max Concurrent Connections"
        description="Maximum simultaneous connections"
        value={config.maxConcurrentConnections}
        onChange={(value) => updateConfig({ maxConcurrentConnections: parseInt(value) })}
        type="number"
      />
      
      <SettingItem
        title="Message Timeout"
        description="Timeout for message delivery (milliseconds)"
        value={config.messageTimeout}
        onChange={(value) => updateConfig({ messageTimeout: parseInt(value) })}
        type="number"
      />
      
      <SettingItem
        title="Retry Attempts"
        description="Number of retry attempts for failed messages"
        value={config.retryAttempts}
        onChange={(value) => updateConfig({ retryAttempts: parseInt(value) })}
        type="number"
      />
    </div>
  );

  const renderAdvancedSettings = () => (
    <div className="settings-section">
      <h3>Advanced Configuration</h3>
      
      <SettingItem
        title="Platform"
        description="Current platform type"
        value={config.platform}
        onChange={(value) => updateConfig({ platform: value as any })}
        type="select"
        options={[
          { value: 'mobile', label: 'Mobile' },
          { value: 'desktop', label: 'Desktop' },
          { value: 'web', label: 'Web' }
        ]}
      />
      
      <SettingItem
        title="Bluetooth Enabled"
        description="Enable Bluetooth Low Energy scanning"
        value={config.bluetoothEnabled}
        onChange={(value) => updateConfig({ bluetoothEnabled: value })}
        type="boolean"
      />
      
      <SettingItem
        title="WiFi Direct Enabled"
        description="Enable WiFi Direct peer discovery"
        value={config.wifiDirectEnabled}
        onChange={(value) => updateConfig({ wifiDirectEnabled: value })}
        type="boolean"
      />
      
      <div className="settings-actions">
        <button className="action-button primary" onClick={exportSettings}>
          📤 Export Settings
        </button>
        <button className="action-button secondary" onClick={importSettings}>
          📥 Import Settings
        </button>
        <button className="action-button danger" onClick={resetToDefaults}>
          🔄 Reset to Defaults
        </button>
      </div>
    </div>
  );

  const renderCurrentSection = () => {
    switch (activeSection) {
      case 'network':
        return renderNetworkSettings();
      case 'security':
        return renderSecuritySettings();
      case 'performance':
        return renderPerformanceSettings();
      case 'advanced':
        return renderAdvancedSettings();
      default:
        return renderNetworkSettings();
    }
  };

  return (
    <div className="settings">
      <div className="settings-header">
        <h2>Settings</h2>
        <div className="settings-info">
          <div className="config-version">Config Version: 1.0.0</div>
          <div className="last-modified">Last Modified: {new Date().toLocaleDateString()}</div>
        </div>
      </div>

      <div className="settings-content">
        <div className="settings-sidebar">
          <nav className="settings-nav">
            <button
              className={`nav-item ${activeSection === 'network' ? 'active' : ''}`}
              onClick={() => setActiveSection('network')}
            >
              <span className="nav-icon">🌐</span>
              <span className="nav-label">Network</span>
            </button>
            <button
              className={`nav-item ${activeSection === 'security' ? 'active' : ''}`}
              onClick={() => setActiveSection('security')}
            >
              <span className="nav-icon">🔒</span>
              <span className="nav-label">Security</span>
            </button>
            <button
              className={`nav-item ${activeSection === 'performance' ? 'active' : ''}`}
              onClick={() => setActiveSection('performance')}
            >
              <span className="nav-icon">⚡</span>
              <span className="nav-label">Performance</span>
            </button>
            <button
              className={`nav-item ${activeSection === 'advanced' ? 'active' : ''}`}
              onClick={() => setActiveSection('advanced')}
            >
              <span className="nav-icon">⚙️</span>
              <span className="nav-label">Advanced</span>
            </button>
          </nav>
        </div>

        <div className="settings-main">
          {renderCurrentSection()}
        </div>
      </div>

      <style jsx>{`
        .settings {
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        .settings-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 1px solid #333333;
        }

        .settings-header h2 {
          margin: 0;
          font-size: 24px;
          font-weight: 600;
        }

        .settings-info {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          font-size: 12px;
          color: #8B8FA8;
        }

        .config-version {
          margin-bottom: 4px;
        }

        .settings-content {
          display: flex;
          flex: 1;
          gap: 30px;
        }

        .settings-sidebar {
          width: 200px;
          flex-shrink: 0;
        }

        .settings-nav {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .nav-item {
          display: flex;
          align-items: center;
          padding: 12px 16px;
          border: none;
          background: transparent;
          color: #AAAAAA;
          cursor: pointer;
          border-radius: 8px;
          transition: all 0.3s ease;
          text-align: left;
        }

        .nav-item:hover {
          background: rgba(255, 255, 255, 0.05);
          color: #FFFFFF;
        }

        .nav-item.active {
          background: rgba(33, 150, 243, 0.2);
          color: #2196F3;
        }

        .nav-icon {
          font-size: 16px;
          margin-right: 12px;
        }

        .nav-label {
          font-size: 14px;
          font-weight: 500;
        }

        .settings-main {
          flex: 1;
          overflow: auto;
        }

        .settings-section {
          max-width: 600px;
        }

        .settings-section h3 {
          margin: 0 0 24px 0;
          font-size: 18px;
          font-weight: 600;
          color: #FFFFFF;
        }

        .setting-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 0;
          border-bottom: 1px solid #333333;
        }

        .setting-item:last-child {
          border-bottom: none;
        }

        .setting-info {
          flex: 1;
          margin-right: 20px;
        }

        .setting-title {
          font-size: 16px;
          font-weight: 500;
          color: #FFFFFF;
          margin-bottom: 4px;
        }

        .setting-description {
          font-size: 14px;
          color: #8B8FA8;
          line-height: 1.4;
        }

        .setting-control {
          flex-shrink: 0;
        }

        .setting-input,
        .setting-select {
          background: #1A1A1A;
          border: 1px solid #333333;
          border-radius: 6px;
          padding: 8px 12px;
          color: #FFFFFF;
          font-size: 14px;
          min-width: 120px;
        }

        .setting-input:focus,
        .setting-select:focus {
          outline: none;
          border-color: #2196F3;
        }

        .switch {
          position: relative;
          display: inline-block;
          width: 50px;
          height: 24px;
        }

        .switch input {
          opacity: 0;
          width: 0;
          height: 0;
        }

        .slider {
          position: absolute;
          cursor: pointer;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: #333333;
          transition: 0.3s;
          border-radius: 24px;
        }

        .slider:before {
          position: absolute;
          content: "";
          height: 18px;
          width: 18px;
          left: 3px;
          bottom: 3px;
          background-color: white;
          transition: 0.3s;
          border-radius: 50%;
        }

        input:checked + .slider {
          background-color: #2196F3;
        }

        input:checked + .slider:before {
          transform: translateX(26px);
        }

        .settings-actions {
          display: flex;
          gap: 12px;
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #333333;
        }

        .action-button {
          padding: 12px 20px;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .action-button.primary {
          background: #2196F3;
          color: white;
        }

        .action-button.primary:hover {
          background: #1976D2;
        }

        .action-button.secondary {
          background: rgba(26, 26, 26, 0.8);
          color: #FFFFFF;
          border: 1px solid #333333;
        }

        .action-button.secondary:hover {
          background: rgba(255, 255, 255, 0.05);
        }

        .action-button.danger {
          background: #F44336;
          color: white;
        }

        .action-button.danger:hover {
          background: #D32F2F;
        }

        @media (max-width: 768px) {
          .settings-content {
            flex-direction: column;
            gap: 20px;
          }
          
          .settings-sidebar {
            width: 100%;
          }
          
          .settings-nav {
            flex-direction: row;
            overflow-x: auto;
          }
          
          .nav-item {
            flex-shrink: 0;
            min-width: 120px;
          }
          
          .settings-actions {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
};

export default Settings;
