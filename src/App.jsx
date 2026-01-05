import { useState, useEffect } from 'react';
import io from 'socket.io-client';
import QRCodeDisplay from './components/QRCodeDisplay';
import QRCodeScanner from './components/QRCodeScanner';
import ConnectionStatus from './components/ConnectionStatus';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3000';

function App() {
  const [socket, setSocket] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [devices, setDevices] = useState([]);

  useEffect(() => {
    // Initialize socket connection
    const newSocket = io(SERVER_URL);
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setConnectionStatus('connected');
    });

    newSocket.on('disconnect', () => {
      setConnectionStatus('disconnected');
    });

    newSocket.on('device_joined', (data) => {
      console.log('Device joined:', data);
      // Update devices list
      setDevices(prev => [...prev, { deviceId: data.deviceId, ...data.deviceInfo }]);
    });

    newSocket.on('device_left', (data) => {
      setDevices(prev => prev.filter(device => device.deviceId !== data.deviceId));
    });

    newSocket.on('clipboard_update', (data) => {
      console.log('Clipboard update received:', data);
      // Handle clipboard update (e.g., update local clipboard)
      // This is where you would write to the clipboard
      // Note: Writing to clipboard requires user permission
      if (data.data.type === 'text') {
        navigator.clipboard.writeText(data.data.content).catch(err => {
          console.error('Failed to write to clipboard:', err);
        });
      }
    });

    return () => {
      newSocket.disconnect();
    };
  }, []);

  const createSession = () => {
    socket.emit('create_session', { deviceType: 'web', deviceName: 'Web Client' }, (response) => {
      if (response.success) {
        setSessionId(response.sessionId);
      } else {
        console.error('Failed to create session:', response.error);
      }
    });
  };

  const joinSession = (scannedSessionId) => {
    socket.emit('join_session', { sessionId: scannedSessionId, deviceType: 'web', deviceName: 'Web Client' }, (response) => {
      if (response.success) {
        setSessionId(response.sessionId);
        setDevices(response.devices);
      } else {
        console.error('Failed to join session:', response.error);
      }
    });
  };

  const sendClipboardData = (data) => {
    if (socket && sessionId) {
      socket.emit('clipboard_data', data);
    }
  };

  return (
    <div>
      <h1>Universal Clipboard</h1>
      <ConnectionStatus status={connectionStatus} sessionId={sessionId} deviceCount={devices.length} />
      
      {!sessionId ? (
        <div>
          <button onClick={createSession}>Create New Session</button>
          <div>Or scan a QR code to join an existing session</div>
          <QRCodeScanner onScan={joinSession} />
        </div>
      ) : (
        <div>
          <QRCodeDisplay sessionId={sessionId} serverUrl={SERVER_URL} />
          <div>
            <h2>Connected Devices</h2>
            <ul>
              {devices.map(device => (
                <li key={device.deviceId}>{device.deviceName} ({device.deviceType})</li>
              ))}
            </ul>
          </div>
          <button onClick={() => sendClipboardData({ type: 'text', content: 'Test clipboard data' })}>
            Send Test Clipboard Data
          </button>
        </div>
      )}
    </div>
  );
}

export default App;