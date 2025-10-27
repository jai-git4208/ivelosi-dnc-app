import React, { useState, useEffect } from 'react';
import { NetworkStatus } from '../../../shared/types/messages';
import { ValidatedNode } from '../../../shared/types/mesh';

interface NetworkMonitorProps {
  networkStatus: NetworkStatus | null;
}

export const NetworkMonitor: React.FC<NetworkMonitorProps> = ({ networkStatus }) => {
  const [validatedNodes, setValidatedNodes] = useState<ValidatedNode[]>([]);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'nodes' | 'routing' | 'analytics'>('overview');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadMockNodes();
  }, []);

  const loadMockNodes = () => {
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
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    // Simulate refresh delay
    setTimeout(() => {
      loadMockNodes();
      setIsRefreshing(false);
    }, 1000);
  };

  const getProtocolIcon = (protocol: string): string => {
    switch (protocol) {
      case 'BLE': return '📶';
      case 'WIFI_DIRECT': return '📡';
      case 'HYBRID': return '🔄';
      default: return '📱';
    }
  };

  const getProtocolColor = (protocol: string): string => {
    switch (protocol) {
      case 'BLE': return '#2196F3';
      case 'WIFI_DIRECT': return '#4CAF50';
      case 'HYBRID': return '#FF9800';
      default: return '#9E9E9E';
    }
  };

  const getTrustScoreColor = (score: number): string => {
    if (score >= 80) return '#4CAF50';
    if (score >= 60) return '#8BC34A';
    if (score >= 40) return '#FF9800';
    if (score >= 20) return '#FF5722';
    return '#F44336';
  };

  const getSignalStrengthColor = (rssi: number): string => {
    if (rssi > -50) return '#4CAF50';
    if (rssi > -60) return '#8BC34A';
    if (rssi > -70) return '#FF9800';
    if (rssi > -80) return '#FF5722';
    return '#F44336';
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

    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    const days = Math.floor(diff / 86400000);
    return `${days}d ago`;
  };

  const getPlatformIcon = (platform?: string): string => {
    switch (platform) {
      case 'android': return '🤖';
      case 'ios': return '🍎';
      case 'windows': return '🪟';
      case 'macos': return '💻';
      case 'linux': return '🐧';
      default: return '📱';
    }
  };

  const renderOverview = () => (
    <div className="overview-content">
      {networkStatus && (
        <div className="status-card">
          <h3>Network Status</h3>
          <div className="status-grid">
            <div className="status-item">
              <span className="status-label">Total Nodes:</span>
              <span className="status-value">{networkStatus.totalNodesDiscovered}</span>
            </div>
            <div className="status-item">
              <span className="status-label">Validated:</span>
              <span className="status-value">{networkStatus.validatedNodes}</span>
            </div>
            <div className="status-item">
              <span className="status-label">Active Connections:</span>
              <span className="status-value">{networkStatus.activeConnections}</span>
            </div>
            <div className="status-item">
              <span className="status-label">Blockchain:</span>
              <span className={`status-value ${networkStatus.blockchainIntegrity ? 'success' : 'error'}`}>
                {networkStatus.blockchainIntegrity ? 'Valid' : 'Invalid'}
              </span>
            </div>
            <div className="status-item">
              <span className="status-label">Network Load:</span>
              <span className="status-value">{(networkStatus.networkLoad * 100).toFixed(1)}%</span>
            </div>
            <div className="status-item">
              <span className="status-label">Battery Impact:</span>
              <span className="status-value">{networkStatus.batteryImpact.toFixed(1)}%</span>
            </div>
          </div>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <div className="stat-value">{validatedNodes.length}</div>
            <div className="stat-label">Connected Nodes</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🔄</div>
          <div className="stat-content">
            <div className="stat-value">{validatedNodes.filter(n => n.meshNode.isRelay).length}</div>
            <div className="stat-label">Relay Nodes</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📶</div>
          <div className="stat-content">
            <div className="stat-value">{validatedNodes.filter(n => n.meshNode.protocol === 'BLE').length}</div>
            <div className="stat-label">BLE Nodes</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📡</div>
          <div className="stat-content">
            <div className="stat-value">{validatedNodes.filter(n => n.meshNode.protocol === 'WIFI_DIRECT').length}</div>
            <div className="stat-label">WiFi Direct</div>
          </div>
        </div>
      </div>

      <div className="protocol-info">
        <h3>Protocol Status</h3>
        <div className="protocol-layers">
          <div className="protocol-layer active">
            <div className="layer-header">
              <div className="layer-number">1</div>
              <div className="layer-name">Signal Filtration</div>
              <div className="layer-status">✅</div>
            </div>
            <div className="layer-description">Adaptive scanning with energy optimization</div>
          </div>
          <div className="protocol-layer active">
            <div className="layer-header">
              <div className="layer-number">2</div>
              <div className="layer-name">Node Identification</div>
              <div className="layer-status">✅</div>
            </div>
            <div className="layer-description">Cryptographic validation and registration</div>
          </div>
          <div className="protocol-layer active">
            <div className="layer-header">
              <div className="layer-number">3</div>
              <div className="layer-name">Dynamic Routing</div>
              <div className="layer-status">✅</div>
            </div>
            <div className="layer-description">ML-optimized routing with self-healing</div>
          </div>
          <div className="protocol-layer active">
            <div className="layer-header">
              <div className="layer-number">4</div>
              <div className="layer-name">Trust System</div>
              <div className="layer-status">✅</div>
            </div>
            <div className="layer-description">Blockchain-based reputation management</div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderNodes = () => (
    <div className="nodes-content">
      <div className="nodes-header">
        <h3>Connected Nodes ({validatedNodes.length})</h3>
        <button 
          className="refresh-button"
          onClick={handleRefresh}
          disabled={isRefreshing}
        >
          {isRefreshing ? '🔄' : '🔄'} Refresh
        </button>
      </div>
      
      <div className="nodes-list">
        {validatedNodes.map((node) => (
          <div key={node.nid} className="node-card">
            <div className="node-header">
              <div className="node-info">
                <div className="node-id">{node.meshNode.nodeId}</div>
                <div className="node-address">{node.meshNode.macAddress}</div>
              </div>
              <div className="node-badges">
                {node.meshNode.isRelay && (
                  <div className="relay-badge">RELAY</div>
                )}
                <div className="platform-icon">
                  {getPlatformIcon(node.meshNode.deviceInfo?.platform)}
                </div>
              </div>
            </div>
            
            <div className="node-details">
              <div className="detail-item">
                <span className="detail-icon">{getProtocolIcon(node.meshNode.protocol)}</span>
                <span 
                  className="detail-text"
                  style={{ color: getProtocolColor(node.meshNode.protocol) }}
                >
                  {node.meshNode.protocol}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-icon">📏</span>
                <span className="detail-text">{formatDistance(node.meshNode.distance)}</span>
              </div>
              <div className="detail-item">
                <span className="detail-icon">📶</span>
                <span 
                  className="detail-text"
                  style={{ color: getSignalStrengthColor(node.meshNode.rssi) }}
                >
                  {node.meshNode.rssi} dBm
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-icon">🛡️</span>
                <span 
                  className="detail-text"
                  style={{ color: getTrustScoreColor(node.meshNode.trustScore) }}
                >
                  {node.meshNode.trustScore}
                </span>
              </div>
            </div>
            
            <div className="node-footer">
              <div className="last-seen">
                Last seen: {formatLastSeen(node.meshNode.lastSeen)}
              </div>
              <div className="status-indicator">
                <div 
                  className="status-dot"
                  style={{
                    backgroundColor: node.meshNode.lastSeen > Date.now() - 300000
                      ? '#4CAF50'
                      : '#FF9800'
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderRouting = () => (
    <div className="routing-content">
      <h3>Routing Information</h3>
      <div className="routing-info">
        <div className="info-card">
          <h4>Dynamic ML Routing</h4>
          <p>O(log n) logarithmic scaling with self-healing capabilities</p>
        </div>
        <div className="info-card">
          <h4>Route Optimization</h4>
          <p>Machine learning algorithms optimize paths for energy efficiency and reliability</p>
        </div>
        <div className="info-card">
          <h4>Self-Healing</h4>
          <p>Automatic route recalculation when nodes become unavailable</p>
        </div>
      </div>
      
      <div className="routing-stats">
        <div className="routing-stat">
          <div className="stat-value">5</div>
          <div className="stat-label">Max Hops</div>
        </div>
        <div className="routing-stat">
          <div className="stat-value">100m</div>
          <div className="stat-label">Mesh Range</div>
        </div>
        <div className="routing-stat">
          <div className="stat-value">95%</div>
          <div className="stat-label">Success Rate</div>
        </div>
      </div>
    </div>
  );

  const renderAnalytics = () => (
    <div className="analytics-content">
      <h3>Network Analytics</h3>
      <div className="analytics-grid">
        <div className="analytics-card">
          <h4>Message Throughput</h4>
          <div className="chart-placeholder">
            <div className="chart-bar" style={{ height: '60%' }}></div>
            <div className="chart-bar" style={{ height: '80%' }}></div>
            <div className="chart-bar" style={{ height: '45%' }}></div>
            <div className="chart-bar" style={{ height: '90%' }}></div>
            <div className="chart-bar" style={{ height: '70%' }}></div>
          </div>
          <div className="chart-label">Messages per minute</div>
        </div>
        
        <div className="analytics-card">
          <h4>Energy Consumption</h4>
          <div className="energy-meter">
            <div className="energy-level" style={{ width: '25%' }}></div>
          </div>
          <div className="energy-text">Low consumption mode active</div>
        </div>
        
        <div className="analytics-card">
          <h4>Node Distribution</h4>
          <div className="distribution-chart">
            <div className="distribution-item">
              <span className="protocol">BLE</span>
              <div className="distribution-bar">
                <div className="bar-fill" style={{ width: '60%' }}></div>
              </div>
              <span className="percentage">60%</span>
            </div>
            <div className="distribution-item">
              <span className="protocol">WiFi Direct</span>
              <div className="distribution-bar">
                <div className="bar-fill" style={{ width: '30%' }}></div>
              </div>
              <span className="percentage">30%</span>
            </div>
            <div className="distribution-item">
              <span className="protocol">Hybrid</span>
              <div className="distribution-bar">
                <div className="bar-fill" style={{ width: '10%' }}></div>
              </div>
              <span className="percentage">10%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="network-monitor">
      <div className="monitor-header">
        <h2>Network Monitor</h2>
        <div className="last-updated">
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>

      <div className="tab-navigation">
        <button
          className={`tab-button ${selectedTab === 'overview' ? 'active' : ''}`}
          onClick={() => setSelectedTab('overview')}
        >
          📊 Overview
        </button>
        <button
          className={`tab-button ${selectedTab === 'nodes' ? 'active' : ''}`}
          onClick={() => setSelectedTab('nodes')}
        >
          📱 Nodes
        </button>
        <button
          className={`tab-button ${selectedTab === 'routing' ? 'active' : ''}`}
          onClick={() => setSelectedTab('routing')}
        >
          🛣️ Routing
        </button>
        <button
          className={`tab-button ${selectedTab === 'analytics' ? 'active' : ''}`}
          onClick={() => setSelectedTab('analytics')}
        >
          📈 Analytics
        </button>
      </div>

      <div className="tab-content">
        {selectedTab === 'overview' && renderOverview()}
        {selectedTab === 'nodes' && renderNodes()}
        {selectedTab === 'routing' && renderRouting()}
        {selectedTab === 'analytics' && renderAnalytics()}
      </div>

      <style jsx>{`
        .network-monitor {
          height: 100%;
          display: flex;
          flex-direction: column;
        }

        .monitor-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
        }

        .monitor-header h2 {
          margin: 0;
          font-size: 24px;
          font-weight: 600;
        }

        .last-updated {
          color: #8B8FA8;
          font-size: 14px;
        }

        .tab-navigation {
          display: flex;
          background: rgba(26, 26, 26, 0.8);
          border-radius: 8px;
          padding: 4px;
          margin-bottom: 20px;
        }

        .tab-button {
          flex: 1;
          padding: 12px 16px;
          border: none;
          background: transparent;
          color: #AAAAAA;
          cursor: pointer;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 500;
          transition: all 0.3s ease;
        }

        .tab-button:hover {
          background: rgba(255, 255, 255, 0.05);
          color: #FFFFFF;
        }

        .tab-button.active {
          background: #007AFF;
          color: #FFFFFF;
        }

        .tab-content {
          flex: 1;
          overflow: auto;
        }

        .overview-content {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .status-card {
          background: rgba(26, 26, 26, 0.8);
          border-radius: 12px;
          padding: 24px;
          border: 1px solid #333333;
        }

        .status-card h3 {
          margin: 0 0 20px 0;
          font-size: 18px;
          font-weight: 600;
        }

        .status-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
        }

        .status-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 0;
          border-bottom: 1px solid #333333;
        }

        .status-item:last-child {
          border-bottom: none;
        }

        .status-label {
          color: #8B8FA8;
          font-size: 14px;
        }

        .status-value {
          color: #FFFFFF;
          font-size: 14px;
          font-weight: 500;
        }

        .status-value.success {
          color: #4CAF50;
        }

        .status-value.error {
          color: #F44336;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
        }

        .stat-card {
          background: rgba(26, 26, 26, 0.8);
          border-radius: 12px;
          padding: 20px;
          border: 1px solid #333333;
          display: flex;
          align-items: center;
          transition: transform 0.3s ease;
        }

        .stat-card:hover {
          transform: translateY(-2px);
        }

        .stat-icon {
          font-size: 32px;
          margin-right: 16px;
        }

        .stat-content {
          flex: 1;
        }

        .stat-value {
          font-size: 24px;
          font-weight: 700;
          color: #FFFFFF;
          margin-bottom: 4px;
        }

        .stat-label {
          font-size: 14px;
          color: #8B8FA8;
        }

        .protocol-info h3 {
          margin: 0 0 20px 0;
          font-size: 18px;
          font-weight: 600;
        }

        .protocol-layers {
          display: grid;
          gap: 12px;
        }

        .protocol-layer {
          background: rgba(26, 26, 26, 0.8);
          border-radius: 8px;
          padding: 16px;
          border-left: 4px solid #333333;
        }

        .protocol-layer.active {
          border-left-color: #4CAF50;
        }

        .layer-header {
          display: flex;
          align-items: center;
          margin-bottom: 8px;
        }

        .layer-number {
          background: #333333;
          color: #FFFFFF;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 12px;
          font-weight: 600;
          margin-right: 12px;
        }

        .layer-name {
          flex: 1;
          font-size: 16px;
          font-weight: 600;
        }

        .layer-status {
          font-size: 16px;
        }

        .layer-description {
          color: #8B8FA8;
          font-size: 14px;
        }

        .nodes-content {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .nodes-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .nodes-header h3 {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
        }

        .refresh-button {
          padding: 8px 16px;
          border: 1px solid #333333;
          border-radius: 6px;
          background: rgba(26, 26, 26, 0.8);
          color: #FFFFFF;
          cursor: pointer;
          font-size: 14px;
          transition: all 0.3s ease;
        }

        .refresh-button:hover {
          background: rgba(33, 150, 243, 0.2);
          border-color: #2196F3;
        }

        .refresh-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .nodes-list {
          display: grid;
          gap: 16px;
        }

        .node-card {
          background: rgba(26, 26, 26, 0.8);
          border-radius: 12px;
          padding: 20px;
          border: 1px solid #333333;
          transition: transform 0.3s ease;
        }

        .node-card:hover {
          transform: translateY(-2px);
        }

        .node-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 16px;
        }

        .node-info {
          flex: 1;
        }

        .node-id {
          font-size: 16px;
          font-weight: 600;
          color: #FFFFFF;
          margin-bottom: 4px;
        }

        .node-address {
          font-size: 12px;
          color: #8B8FA8;
        }

        .node-badges {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .relay-badge {
          background: #FF9800;
          color: #FFFFFF;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 10px;
          font-weight: 600;
        }

        .platform-icon {
          font-size: 16px;
        }

        .node-details {
          display: flex;
          flex-wrap: wrap;
          gap: 16px;
          margin-bottom: 16px;
        }

        .detail-item {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .detail-icon {
          font-size: 14px;
        }

        .detail-text {
          font-size: 12px;
          font-weight: 500;
          color: #FFFFFF;
        }

        .node-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 12px;
          border-top: 1px solid #333333;
        }

        .last-seen {
          font-size: 11px;
          color: #8B8FA8;
        }

        .status-indicator {
          display: flex;
          align-items: center;
        }

        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .routing-content {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .routing-content h3 {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
        }

        .routing-info {
          display: grid;
          gap: 16px;
        }

        .info-card {
          background: rgba(26, 26, 26, 0.8);
          border-radius: 12px;
          padding: 20px;
          border: 1px solid #333333;
        }

        .info-card h4 {
          margin: 0 0 8px 0;
          font-size: 16px;
          font-weight: 600;
          color: #FFFFFF;
        }

        .info-card p {
          margin: 0;
          font-size: 14px;
          color: #8B8FA8;
          line-height: 1.5;
        }

        .routing-stats {
          display: flex;
          justify-content: space-around;
          background: rgba(26, 26, 26, 0.8);
          border-radius: 12px;
          padding: 20px;
          border: 1px solid #333333;
        }

        .routing-stat {
          text-align: center;
        }

        .routing-stat .stat-value {
          font-size: 24px;
          font-weight: 700;
          color: #FFFFFF;
          margin-bottom: 4px;
        }

        .routing-stat .stat-label {
          font-size: 12px;
          color: #8B8FA8;
        }

        .analytics-content {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .analytics-content h3 {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
        }

        .analytics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 20px;
        }

        .analytics-card {
          background: rgba(26, 26, 26, 0.8);
          border-radius: 12px;
          padding: 20px;
          border: 1px solid #333333;
        }

        .analytics-card h4 {
          margin: 0 0 16px 0;
          font-size: 16px;
          font-weight: 600;
          color: #FFFFFF;
        }

        .chart-placeholder {
          display: flex;
          align-items: end;
          height: 100px;
          gap: 8px;
          margin-bottom: 8px;
        }

        .chart-bar {
          flex: 1;
          background: linear-gradient(to top, #2196F3, #4CAF50);
          border-radius: 4px 4px 0 0;
          min-height: 20px;
        }

        .chart-label {
          font-size: 12px;
          color: #8B8FA8;
          text-align: center;
        }

        .energy-meter {
          height: 20px;
          background: #333333;
          border-radius: 10px;
          overflow: hidden;
          margin-bottom: 8px;
        }

        .energy-level {
          height: 100%;
          background: linear-gradient(90deg, #4CAF50, #8BC34A);
          transition: width 0.3s ease;
        }

        .energy-text {
          font-size: 12px;
          color: #8B8FA8;
          text-align: center;
        }

        .distribution-chart {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .distribution-item {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .protocol {
          font-size: 12px;
          color: #FFFFFF;
          width: 80px;
        }

        .distribution-bar {
          flex: 1;
          height: 8px;
          background: #333333;
          border-radius: 4px;
          overflow: hidden;
        }

        .bar-fill {
          height: 100%;
          background: linear-gradient(90deg, #2196F3, #4CAF50);
          transition: width 0.3s ease;
        }

        .percentage {
          font-size: 12px;
          color: #8B8FA8;
          width: 30px;
          text-align: right;
        }

        @media (max-width: 768px) {
          .tab-navigation {
            flex-wrap: wrap;
          }
          
          .tab-button {
            flex: 1 1 50%;
          }
          
          .stats-grid {
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          }
          
          .analytics-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default NetworkMonitor;
