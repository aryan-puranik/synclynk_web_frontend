import React, { useState, useEffect } from 'react';
import { QRCodeCanvas } from "qrcode.react";
import { Copy, Download, RefreshCw } from 'lucide-react';

const QRCodeDisplay = ({ sessionId, serverUrl, onRefresh }) => {
  const [qrData, setQrData] = useState('');
  const [copied, setCopied] = useState(false);
  const [manualCode, setManualCode] = useState('');

  useEffect(() => {
    if (sessionId && serverUrl) {
      const data = {
        sessionId,
        serverUrl,
        timestamp: Date.now(),
        type: 'clipboard-pairing'
      };
      const encodedData = btoa(JSON.stringify(data));
      setQrData(encodedData);
      setManualCode(sessionId);
    }
  }, [sessionId, serverUrl]);

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const downloadQRCode = () => {
    const canvas = document.getElementById('qrcode-canvas');
    if (canvas) {
      const pngUrl = canvas
        .toDataURL('image/png')
        .replace('image/png', 'image/octet-stream');
      const downloadLink = document.createElement('a');
      downloadLink.href = pngUrl;
      downloadLink.download = `clipboard-session-${sessionId}.png`;
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    }
  };

  if (!sessionId) {
    return (
      <div className="card text-center">
        <p className="text-gray-500">No active session</p>
      </div>
    );
  }

  return (
    <div className="card max-w-md mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Pairing Code</h3>
        <div className="flex space-x-2">
          <button
            onClick={onRefresh}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Refresh QR Code"
          >
            <RefreshCw size={20} />
          </button>
          <button
            onClick={downloadQRCode}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            title="Download QR Code"
          >
            <Download size={20} />
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center space-y-6">
        {/* QR Code */}
        <div className="p-4 bg-white border rounded-lg">
          <QRCodeCanvas
            id="qrcode-canvas"
            value={qrData}
            size={256}
            level="H"
            includeMargin
          />
        </div>

        <div className="text-sm text-gray-500 text-center">
          Scan this QR code with another device to pair
        </div>

        {/* Session ID Display */}
        <div className="w-full">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Session ID (for manual entry)
          </label>
          <div className="flex">
            <input
              type="text"
              value={manualCode}
              readOnly
              className="flex-1 px-3 py-2 border rounded-l-lg bg-gray-50 font-mono text-sm"
            />
            <button
              onClick={() => copyToClipboard(manualCode)}
              className="px-4 py-2 bg-primary-600 text-white rounded-r-lg hover:bg-primary-500 transition-colors flex items-center space-x-2"
            >
              <Copy size={16} />
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Server URL */}
        <div className="text-xs text-gray-500">
          Server: {serverUrl}
        </div>
      </div>
    </div>
  );
};

export default QRCodeDisplay;