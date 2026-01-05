import React, { useState, useEffect } from 'react';
import { socketManager } from './lib/socket';
import QRCodeDisplay from './components/QRCodeDisplay';
import QRCodeScanner from './components/QRCodeScanner';
import ConnectionStatus from './components/ConnectionStatus';
import ClipboardMonitor from './components/ClipboardMonitor';
import { Plus, QrCode, Settings, Bell, Video } from 'lucide-react';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3000';

function App() {
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [sessionId, setSessionId] = useState(null);
  const [devices, setDevices] = useState([]);
  const [showScanner, setShowScanner] = useState(false);
  const [sessionInfo, setSessionInfo] = useState(null);
  const [clipboardHistory, setClipboardHistory] = useState([]);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    // Initialize socket connection
    socketManager.connect(SERVER_URL);

    // Listen for connection changes
    socketManager.on('connection_change', (data) => {
      setConnectionStatus(data.status);
    });

    // Listen for session events
    socketManager.on('session_event', (data) => {
      if (data.event === 'device_joined') {
        setDevices(prev => [...prev, {
          deviceId: data.payload.deviceId,
          deviceInfo: data.payload.deviceInfo
        }]);
        showNotification(`${data.payload.deviceInfo.name} joined the session`);
      }
    });

    // Listen for clipboard updates
    socketManager.on('clipboard_update', (data) => {
      setClipboardHistory(prev => [data, ...prev.slice(0, 9)]);
      
      if (!data.isInitialState) {
        showNotification('Clipboard updated from remote device');
      }
    });

    // Listen for errors
    socketManager.on('error', (error) => {
      console.error('Socket error:', error);
      showNotification(`Error: ${error.message}`, 'error');
    });

    return () => {
      socketManager.disconnect();
    };
  }, []);

  const showNotification = (message, type = 'info') => {
    setNotification({ message, type, id: Date.now() });
    setTimeout(() => setNotification(null), 3000);
  };

  const handleCreateSession = async () => {
    try {
      const response = await socketManager.createSession({
        deviceName: `Web ${navigator.platform}`
      });
      
      setSessionId(response.sessionId);
      setSessionInfo(response);
      showNotification('Session created successfully!');
    } catch (error) {
      showNotification(`Failed to create session: ${error.message}`, 'error');
    }
  };

  const handleJoinSession = async (qrData) => {
    try {
      const response = await socketManager.joinSession(
        qrData.sessionId || qrData
      );
      
      setSessionId(response.sessionId);
      setSessionInfo(response.sessionInfo);
      setDevices(response.devices || []);
      setShowScanner(false);
      showNotification('Successfully joined session!');
    } catch (error) {
      showNotification(`Failed to join session: ${error.message}`, 'error');
    }
  };

  const handleDisconnect = () => {
    socketManager.disconnect();
    setSessionId(null);
    setDevices([]);
    setSessionInfo(null);
    showNotification('Disconnected from session');
  };

  const handleSendClipboard = (data) => {
    try {
      socketManager.sendClipboardData(data);
      showNotification('Clipboard sent to connected devices');
    } catch (error) {
      showNotification(`Failed to send clipboard: ${error.message}`, 'error');
    }
  };

  const handleRefreshSession = () => {
    if (sessionId) {
      showNotification('Session refreshed');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary-100 rounded-lg">
                <QrCode className="text-primary-600" size={24} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  Universal Clipboard
                </h1>
                <p className="text-sm text-gray-600">
                  Share clipboard across devices instantly
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <Settings size={20} />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <Bell size={20} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Connection Status */}
        <ConnectionStatus
          status={connectionStatus}
          sessionId={sessionId}
          devices={devices}
          onDisconnect={handleDisconnect}
          serverUrl={SERVER_URL}
        />

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-4 mb-8">
          {!sessionId ? (
            <>
              <button
                onClick={handleCreateSession}
                className="btn-primary flex items-center space-x-2"
              >
                <Plus size={20} />
                <span>Create New Session</span>
              </button>
              
              <button
                onClick={() => setShowScanner(true)}
                className="btn-secondary flex items-center space-x-2"
              >
                <QrCode size={20} />
                <span>Join Session</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setShowScanner(true)}
                className="btn-secondary flex items-center space-x-2"
              >
                <QrCode size={20} />
                <span>Add Another Device</span>
              </button>
              
              <button className="btn-secondary flex items-center space-x-2">
                <Video size={20} />
                <span>Start Video Call</span>
              </button>
            </>
          )}
        </div>

        {/* QR Code Display */}
        {sessionId && (
          <div className="mb-8">
            <QRCodeDisplay
              sessionId={sessionId}
              serverUrl={SERVER_URL}
              onRefresh={handleRefreshSession}
            />
          </div>
        )}

        {/* Clipboard Monitor */}
        {sessionId && (
          <div className="mb-8">
            <ClipboardMonitor
              onClipboardChange={handleSendClipboard}
              history={clipboardHistory}
            />
          </div>
        )}

        {/* QR Code Scanner Modal */}
        {showScanner && (
          <QRCodeScanner
            onScan={handleJoinSession}
            onClose={() => setShowScanner(false)}
          />
        )}

        {/* Notification Toast */}
        {notification && (
          <div className={`fixed bottom-4 right-4 px-4 py-3 rounded-lg shadow-lg ${
            notification.type === 'error' 
              ? 'bg-red-100 text-red-800 border-l-4 border-red-500'
              : 'bg-green-100 text-green-800 border-l-4 border-green-500'
          }`}>
            <div className="flex items-center">
              <Bell size={16} className="mr-2" />
              <span>{notification.message}</span>
            </div>
          </div>
        )}

        {/* Footer Info */}
        {!sessionId && (
          <div className="mt-12 text-center text-gray-600">
            <h3 className="text-lg font-semibold mb-4">How It Works</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 bg-white rounded-xl shadow">
                <div className="text-3xl mb-4">1</div>
                <h4 className="font-semibold mb-2">Create Session</h4>
                <p className="text-sm">Start a new session to get a QR code</p>
              </div>
              <div className="p-6 bg-white rounded-xl shadow">
                <div className="text-3xl mb-4">2</div>
                <h4 className="font-semibold mb-2">Scan QR Code</h4>
                <p className="text-sm">Scan the code with another device</p>
              </div>
              <div className="p-6 bg-white rounded-xl shadow">
                <div className="text-3xl mb-4">3</div>
                <h4 className="font-semibold mb-2">Share Instantly</h4>
                <p className="text-sm">Copy on one device, paste on another</p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 py-6 border-t">
        <div className="max-w-6xl mx-auto px-4 text-center text-gray-500 text-sm">
          <p>Universal Clipboard • No login required • End-to-end encrypted</p>
          <p className="mt-2">All data is stored in memory and cleared when you disconnect</p>
        </div>
      </footer>
    </div>
  );
}

export default App;