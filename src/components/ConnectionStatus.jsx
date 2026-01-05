import React from 'react';
import { Wifi, WifiOff, Users, Clock, Smartphone, Monitor } from 'lucide-react';

const ConnectionStatus = ({ 
  status, 
  sessionId, 
  devices = [], 
  onDisconnect,
  serverUrl 
}) => {
  const getStatusInfo = () => {
    switch (status) {
      case 'connected':
        return {
          color: 'text-green-600',
          bgColor: 'bg-green-100',
          icon: <Wifi className="text-green-600" />,
          text: 'Connected'
        };
      case 'connecting':
        return {
          color: 'text-yellow-600',
          bgColor: 'bg-yellow-100',
          icon: <Wifi className="text-yellow-600 animate-pulse" />,
          text: 'Connecting...'
        };
      case 'disconnected':
        return {
          color: 'text-red-600',
          bgColor: 'bg-red-100',
          icon: <WifiOff className="text-red-600" />,
          text: 'Disconnected'
        };
      default:
        return {
          color: 'text-gray-600',
          bgColor: 'bg-gray-100',
          icon: <WifiOff className="text-gray-600" />,
          text: 'Unknown'
        };
    }
  };

  const getDeviceIcon = (deviceType) => {
    switch (deviceType) {
      case 'mobile':
        return <Smartphone size={16} />;
      case 'android':
        return <Smartphone size={16} />;
      case 'web':
        return <Monitor size={16} />;
      default:
        return <Monitor size={16} />;
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <div className="card mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg ${statusInfo.bgColor}`}>
            {statusInfo.icon}
          </div>
          <div>
            <h3 className="font-semibold">Connection Status</h3>
            <p className={`text-sm ${statusInfo.color}`}>
              {statusInfo.text}
              {sessionId && ` • Session: ${sessionId.substring(0, 8)}...`}
            </p>
          </div>
        </div>
        
        {status === 'connected' && onDisconnect && (
          <button
            onClick={onDisconnect}
            className="px-4 py-2 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors"
          >
            Disconnect
          </button>
        )}
      </div>

      {status === 'connected' && (
        <>
          {/* Device List */}
          <div className="mb-4">
            <div className="flex items-center text-gray-600 mb-2">
              <Users size={16} className="mr-2" />
              <span className="font-medium">Connected Devices</span>
              <span className="ml-2 px-2 py-1 bg-gray-100 rounded-full text-xs">
                {devices.length + 1} total
              </span>
            </div>
            
            <div className="space-y-2">
              {/* This device */}
              <div className="flex items-center justify-between p-2 bg-blue-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Monitor size={14} className="text-blue-600" />
                  <span className="text-sm font-medium">This Device</span>
                </div>
                <span className="text-xs text-blue-600 px-2 py-1 bg-blue-100 rounded">
                  You
                </span>
              </div>
              
              {/* Other devices */}
              {devices.map((device) => (
                <div 
                  key={device.deviceId} 
                  className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <div className="flex items-center space-x-2">
                    {getDeviceIcon(device.deviceInfo.type)}
                    <div>
                      <p className="text-sm font-medium">
                        {device.deviceInfo.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {device.deviceInfo.type} • {device.deviceInfo.platform}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(device.deviceInfo.joinedAt).toLocaleTimeString()}
                  </span>
                </div>
              ))}
              
              {devices.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-4">
                  No other devices connected. Share the QR code to pair.
                </p>
              )}
            </div>
          </div>

          {/* Server Info */}
          <div className="pt-4 border-t">
            <div className="flex items-center text-sm text-gray-600">
              <Clock size={14} className="mr-2" />
              <span>Server: </span>
              <code className="ml-2 px-2 py-1 bg-gray-100 rounded text-xs">
                {serverUrl}
              </code>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ConnectionStatus;