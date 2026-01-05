import { io } from 'socket.io-client';

class SocketManager {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
    this.reconnectionAttempts = 0;
    this.maxReconnectionAttempts = 5;
  }

  connect(serverUrl) {
    if (this.socket?.connected) {
      return this.socket;
    }

    this.socket = io(serverUrl, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: this.maxReconnectionAttempts,
      timeout: 10000,
      auth: {
        clientType: 'web',
        version: '1.0.0'
      }
    });

    this.setupEventHandlers();
    return this.socket;
  }

  setupEventHandlers() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('Connected to server:', this.socket.id);
      this.reconnectionAttempts = 0;
      this.emitEvent('connection_change', { status: 'connected', socketId: this.socket.id });
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Disconnected:', reason);
      this.emitEvent('connection_change', { status: 'disconnected', reason });
      
      if (reason === 'io server disconnect') {
        // Server intentionally disconnected, wait before reconnecting
        setTimeout(() => this.socket.connect(), 1000);
      }
    });

    this.socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
      this.reconnectionAttempts++;
      this.emitEvent('connection_change', { 
        status: 'error', 
        error: error.message,
        attempts: this.reconnectionAttempts
      });
    });

    // Clipboard events
    this.socket.on('clipboard_update', (data) => {
      this.emitEvent('clipboard_update', data);
    });

    // Session events
    this.socket.on('session_event', (data) => {
      this.emitEvent('session_event', data);
    });

    // Error events
    this.socket.on('error', (error) => {
      this.emitEvent('error', error);
    });
  }

  createSession(deviceInfo) {
    return new Promise((resolve, reject) => {
      if (!this.socket?.connected) {
        reject(new Error('Not connected to server'));
        return;
      }

      const info = {
        deviceType: 'web',
        deviceName: deviceInfo.deviceName || this.getDefaultDeviceName(),
        platform: navigator.platform,
        os: this.getOSInfo(),
        browser: this.getBrowserInfo(),
        ...deviceInfo
      };

      this.socket.emit('create_session', info, (response) => {
        if (response.success) {
          resolve(response);
        } else {
          reject(new Error(response.error || 'Failed to create session'));
        }
      });
    });
  }

  joinSession(sessionIdOrQRData) {
    return new Promise((resolve, reject) => {
      if (!this.socket?.connected) {
        reject(new Error('Not connected to server'));
        return;
      }

      const data = sessionIdOrQRData.includes('{') 
        ? { qrData: sessionIdOrQRData }
        : { sessionId: sessionIdOrQRData };

      const deviceInfo = {
        deviceType: 'web',
        deviceName: this.getDefaultDeviceName(),
        platform: navigator.platform,
        os: this.getOSInfo(),
        browser: this.getBrowserInfo()
      };

      this.socket.emit('join_session', { ...data, ...deviceInfo }, (response) => {
        if (response.success) {
          resolve(response);
        } else {
          reject(new Error(response.error || 'Failed to join session'));
        }
      });
    });
  }

  sendClipboardData(data) {
    if (!this.socket?.connected) {
      throw new Error('Not connected to server');
    }

    this.socket.emit('clipboard_data', {
      type: data.type,
      content: data.content,
      metadata: {
        mimeType: data.metadata?.mimeType,
        source: 'web',
        timestamp: Date.now()
      }
    });
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // Event handling
  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).delete(callback);
    }
  }

  emitEvent(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => callback(data));
    }
  }

  // Utility methods
  getDefaultDeviceName() {
    return `${navigator.platform} - ${navigator.userAgent.split(' ')[0]}`;
  }

  getOSInfo() {
    const userAgent = navigator.userAgent;
    if (userAgent.includes('Windows')) return 'Windows';
    if (userAgent.includes('Mac')) return 'macOS';
    if (userAgent.includes('Linux')) return 'Linux';
    if (userAgent.includes('Android')) return 'Android';
    if (userAgent.includes('iOS')) return 'iOS';
    return 'Unknown';
  }

  getBrowserInfo() {
    const userAgent = navigator.userAgent;
    if (userAgent.includes('Chrome')) return 'Chrome';
    if (userAgent.includes('Firefox')) return 'Firefox';
    if (userAgent.includes('Safari')) return 'Safari';
    if (userAgent.includes('Edge')) return 'Edge';
    return 'Unknown Browser';
  }

  get isConnected() {
    return this.socket?.connected || false;
  }

  get socketId() {
    return this.socket?.id;
  }
}

export const socketManager = new SocketManager();