import React, { useState, useEffect } from 'react';
import { NetworkStatus } from '../../../shared/types/messages';

interface DashboardProps {
  networkStatus: NetworkStatus | null;
}

export const Dashboard: React.FC<DashboardProps> = ({ networkStatus }) => {
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    setIsAnimating(true);
    const timer = setTimeout(() => setIsAnimating(false), 1000);
    return () => clearTimeout(timer);
  }, [networkStatus]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Connected':
        return '#4CAF50';
      case 'Limited':
        return '#FF9800';
      case 'Disconnected':
        return '#F44336';
      default:
        return '#9E9E9E';
    }
  };

  const getStatusText = () => {
    if (!networkStatus) return 'Disconnected';
    if (networkStatus.blockchainIntegrity && networkStatus.activeConnections > 0) {
      return 'Connected';
    } else if (networkStatus.activeConnections > 0) {
      return 'Limited';
    } else {
      return 'Disconnected';
    }
  };

  const StatCard: React.FC<{
    title: string;
    value: string | number;
    icon: string;
    color: string;
    trend?: string;
  }> = ({ title, value, icon, color, trend }) => (
    <div className={`stat-card ${isAnimating ? 'animate' : ''}`}>
      <div className="stat-icon" style={{ color }}>
        {icon}
      </div>
      <div className="stat-content">
        <div className="stat-value" style={{ color }}>
          {value}
        </div>
        <div className="stat-title">{title}</div>
        {trend && (
          <div className="stat-trend">
            <span className="trend-icon">📈</span>
            <span>{trend}</span>
          </div>
        )}
      </div>
    </div>
  );

  const ProtocolLayer: React.FC<{
    layer: number;
    name: string;
    description: string;
    status: 'active' | 'inactive' | 'warning';
  }> = ({ layer, name, description, status }) => (
    <div className={`protocol-layer ${status}`}>
      <div className="layer-header">
        <div className="layer-number">Layer {layer}</div>
        <div className="layer-name">{name}</div>
        <div className={`layer-status ${status}`}>
          {status === 'active' ? '✅' : status === 'warning' ? '⚠️' : '❌'}
        </div>
      </div>
      <div className="layer-description">{description}</div>
    </div>
  );

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Network Dashboard</h2>
        <div className="last-updated">
          Last updated: {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* Status Overview */}
      <div className="status-overview">
        <div className="status-card">
          <div className="status-header">
            <h3>Network Status</h3>
            <div 
              className="status-indicator"
              style={{ backgroundColor: getStatusColor(getStatusText()) }}
            >
              {getStatusText()}
            </div>
          </div>
          {networkStatus && (
            <div className="status-details">
              <div className="status-item">
                <span>Blockchain Integrity:</span>
                <span className={networkStatus.blockchainIntegrity ? 'success' : 'error'}>
                  {networkStatus.blockchainIntegrity ? 'Valid' : 'Invalid'}
                </span>
              </div>
              <div className="status-item">
                <span>Energy Efficiency:</span>
                <span className="success">60-80% Battery Savings</span>
              </div>
              <div className="status-item">
                <span>Scaling:</span>
                <span className="info">O(log n) Logarithmic</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Statistics Grid */}
      <div className="stats-grid">
        <StatCard
          title="Nodes Discovered"
          value={networkStatus?.totalNodesDiscovered || 0}
          icon="📡"
          color="#4CAF50"
          trend="+2 this hour"
        />
        <StatCard
          title="Validated Nodes"
          value={networkStatus?.validatedNodes || 0}
          icon="✅"
          color="#2196F3"
          trend="+1 this hour"
        />
        <StatCard
          title="Active Connections"
          value={networkStatus?.activeConnections || 0}
          icon="🔗"
          color="#FF9800"
        />
        <StatCard
          title="Network Load"
          value={`${((networkStatus?.networkLoad || 0) * 100).toFixed(1)}%`}
          icon="📊"
          color="#9C27B0"
        />
        <StatCard
          title="Battery Impact"
          value={`${(networkStatus?.batteryImpact || 0).toFixed(1)}%`}
          icon="🔋"
          color="#F44336"
        />
        <StatCard
          title="Uptime"
          value="2h 34m"
          icon="⏱️"
          color="#607D8B"
        />
      </div>

      {/* Protocol Status */}
      <div className="protocol-section">
        <h3>DNC Protocol Status</h3>
        <div className="protocol-layers">
          <ProtocolLayer
            layer={1}
            name="Signal Filtration"
            description="Adaptive scanning with energy optimization"
            status="active"
          />
          <ProtocolLayer
            layer={2}
            name="Node Identification"
            description="Cryptographic validation and registration"
            status="active"
          />
          <ProtocolLayer
            layer={3}
            name="Dynamic Routing"
            description="ML-optimized routing with self-healing"
            status="active"
          />
          <ProtocolLayer
            layer={4}
            name="Trust System"
            description="Blockchain-based reputation management"
            status="active"
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h3>Quick Actions</h3>
        <div className="action-buttons">
          <button className="action-button primary">
            <span className="action-icon">💬</span>
            <span>Start Chat</span>
          </button>
          <button className="action-button secondary">
            <span className="action-icon">📡</span>
            <span>Scan Network</span>
          </button>
          <button className="action-button secondary">
            <span className="action-icon">📊</span>
            <span>View Analytics</span>
          </button>
          <button className="action-button secondary">
            <span className="action-icon">⚙️</span>
            <span>Settings</span>
          </button>
        </div>
      </div>

      <style jsx>{`
        .dashboard {
          max-width: 1200px;
          margin: 0 auto;
        }

        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
        }

        .dashboard-header h2 {
          margin: 0;
          font-size: 24px;
          font-weight: 600;
        }

        .last-updated {
          color: #8B8FA8;
          font-size: 14px;
        }

        .status-overview {
          margin-bottom: 30px;
        }

        .status-card {
          background: rgba(26, 26, 26, 0.8);
          border-radius: 12px;
          padding: 24px;
          border: 1px solid #333333;
        }

        .status-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .status-header h3 {
          margin: 0;
          font-size: 18px;
          font-weight: 600;
        }

        .status-indicator {
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 500;
          color: white;
        }

        .status-details {
          display: grid;
          gap: 12px;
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

        .success {
          color: #4CAF50;
          font-weight: 500;
        }

        .error {
          color: #F44336;
          font-weight: 500;
        }

        .info {
          color: #2196F3;
          font-weight: 500;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }

        .stat-card {
          background: rgba(26, 26, 26, 0.8);
          border-radius: 12px;
          padding: 20px;
          border: 1px solid #333333;
          display: flex;
          align-items: center;
          transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
        }

        .stat-card.animate {
          animation: slideInUp 0.6s ease-out;
        }

        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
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
          margin-bottom: 4px;
        }

        .stat-title {
          font-size: 14px;
          color: #8B8FA8;
          margin-bottom: 4px;
        }

        .stat-trend {
          display: flex;
          align-items: center;
          font-size: 12px;
          color: #4CAF50;
        }

        .trend-icon {
          margin-right: 4px;
        }

        .protocol-section {
          margin-bottom: 30px;
        }

        .protocol-section h3 {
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
          transition: all 0.3s ease;
        }

        .protocol-layer.active {
          border-left-color: #4CAF50;
        }

        .protocol-layer.warning {
          border-left-color: #FF9800;
        }

        .protocol-layer.inactive {
          border-left-color: #F44336;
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

        .quick-actions h3 {
          margin: 0 0 20px 0;
          font-size: 18px;
          font-weight: 600;
        }

        .action-buttons {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          gap: 16px;
        }

        .action-button {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 20px;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s ease;
          font-size: 14px;
          font-weight: 500;
        }

        .action-button.primary {
          background: linear-gradient(45deg, #4CAF50, #45a049);
          color: white;
        }

        .action-button.secondary {
          background: rgba(26, 26, 26, 0.8);
          color: #FFFFFF;
          border: 1px solid #333333;
        }

        .action-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
        }

        .action-icon {
          font-size: 24px;
          margin-bottom: 8px;
        }

        @media (max-width: 768px) {
          .stats-grid {
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
          }
          
          .action-buttons {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;
