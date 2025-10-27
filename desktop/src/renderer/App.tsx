import React, { useState, useEffect } from 'react';
import { Dashboard } from './components/Dashboard';
import { Chat } from './components/Chat';
import { NetworkMonitor } from './components/NetworkMonitor';
import { Settings } from './components/Settings';
import { NetworkStatus } from '../../shared/types/messages';

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'dashboard' | 'chat' | 'network' | 'settings'>('dashboard');
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Initialize DNC Protocol
      console.log('Initializing DNC Protocol...');
      
      // Simulate initialization
      setTimeout(() => {
        setIsInitialized(true);
        setNetworkStatus({
          totalNodesDiscovered: 5,
          validatedNodes: 3,
          activeConnections: 2,
          blockchainIntegrity: true,
          networkLoad: 0.3,
          batteryImpact: 1.5
        });
      }, 2000);
    } catch (error) {
      console.error('Failed to initialize app:', error);
    }
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard networkStatus={networkStatus} />;
      case 'chat':
        return <Chat />;
      case 'network':
        return <NetworkMonitor networkStatus={networkStatus} />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard networkStatus={networkStatus} />;
    }
  };

  return (
    <div className="app">
      <div className="app-header">
        <div className="app-title">
          <h1>Ivelosi DNC</h1>
          <p>Decentralized Network Communication</p>
        </div>
        <div className="app-status">
          {isInitialized ? (
            <div className="status-indicator active">
              <div className="status-dot"></div>
              <span>Network Active</span>
            </div>
          ) : (
            <div className="status-indicator inactive">
              <div className="status-dot"></div>
              <span>Initializing...</span>
            </div>
          )}
        </div>
      </div>

      <div className="app-content">
        <nav className="app-nav">
          <button
            className={`nav-button ${currentView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentView('dashboard')}
          >
            <span className="nav-icon">📊</span>
            <span className="nav-label">Dashboard</span>
          </button>
          <button
            className={`nav-button ${currentView === 'chat' ? 'active' : ''}`}
            onClick={() => setCurrentView('chat')}
          >
            <span className="nav-icon">💬</span>
            <span className="nav-label">Chat</span>
          </button>
          <button
            className={`nav-button ${currentView === 'network' ? 'active' : ''}`}
            onClick={() => setCurrentView('network')}
          >
            <span className="nav-icon">📡</span>
            <span className="nav-label">Network</span>
          </button>
          <button
            className={`nav-button ${currentView === 'settings' ? 'active' : ''}`}
            onClick={() => setCurrentView('settings')}
          >
            <span className="nav-icon">⚙️</span>
            <span className="nav-label">Settings</span>
          </button>
        </nav>

        <main className="app-main">
          {renderCurrentView()}
        </main>
      </div>

      <style jsx>{`
        .app {
          display: flex;
          flex-direction: column;
          height: 100vh;
          background: linear-gradient(135deg, #0A0E27 0%, #1A1F3A 100%);
          color: #FFFFFF;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        .app-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 30px;
          border-bottom: 1px solid #333333;
          background: rgba(26, 31, 58, 0.8);
          backdrop-filter: blur(10px);
        }

        .app-title h1 {
          margin: 0;
          font-size: 28px;
          font-weight: 700;
          background: linear-gradient(45deg, #4CAF50, #2196F3);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .app-title p {
          margin: 5px 0 0 0;
          font-size: 14px;
          color: #8B8FA8;
        }

        .app-status {
          display: flex;
          align-items: center;
        }

        .status-indicator {
          display: flex;
          align-items: center;
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 500;
        }

        .status-indicator.active {
          background: rgba(76, 175, 80, 0.2);
          color: #4CAF50;
        }

        .status-indicator.inactive {
          background: rgba(255, 152, 0, 0.2);
          color: #FF9800;
        }

        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          margin-right: 8px;
          background: currentColor;
        }

        .app-content {
          display: flex;
          flex: 1;
          overflow: hidden;
        }

        .app-nav {
          display: flex;
          flex-direction: column;
          width: 200px;
          background: rgba(26, 26, 26, 0.9);
          border-right: 1px solid #333333;
          padding: 20px 0;
        }

        .nav-button {
          display: flex;
          align-items: center;
          padding: 16px 24px;
          border: none;
          background: transparent;
          color: #AAAAAA;
          cursor: pointer;
          transition: all 0.3s ease;
          text-align: left;
        }

        .nav-button:hover {
          background: rgba(255, 255, 255, 0.05);
          color: #FFFFFF;
        }

        .nav-button.active {
          background: rgba(33, 150, 243, 0.2);
          color: #2196F3;
          border-right: 3px solid #2196F3;
        }

        .nav-icon {
          font-size: 20px;
          margin-right: 12px;
        }

        .nav-label {
          font-size: 16px;
          font-weight: 500;
        }

        .app-main {
          flex: 1;
          overflow: auto;
          padding: 30px;
        }

        @media (max-width: 768px) {
          .app-nav {
            width: 60px;
          }
          
          .nav-label {
            display: none;
          }
          
          .nav-icon {
            margin-right: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default App;
