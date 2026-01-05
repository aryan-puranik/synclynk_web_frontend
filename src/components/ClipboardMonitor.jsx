import React, { useState, useEffect } from 'react';
import { Copy, Check, Clock, Globe } from 'lucide-react';

const ClipboardMonitor = ({ onClipboardChange, history = [] }) => {
  const [lastClipboard, setLastClipboard] = useState('');
  const [isMonitoring, setIsMonitoring] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isMonitoring) return;

    let lastContent = '';
    const checkInterval = setInterval(async () => {
      try {
        const content = await navigator.clipboard.readText();
        if (content && content !== lastContent && content !== lastClipboard) {
          setLastClipboard(content);
          lastContent = content;
          
          // Notify parent component
          onClipboardChange?.({
            type: 'text',
            content: content,
            metadata: {
              mimeType: 'text/plain',
              source: 'web'
            }
          });
        }
      } catch (err) {
        // Clipboard permission might be denied
        console.log('Clipboard permission needed');
      }
    }, 1000);

    return () => clearInterval(checkInterval);
  }, [isMonitoring, lastClipboard, onClipboardChange]);

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Clipboard Sync</h3>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">
            {isMonitoring ? 'Monitoring' : 'Paused'}
          </span>
          <button
            onClick={() => setIsMonitoring(!isMonitoring)}
            className={`px-3 py-1 rounded-full text-sm ${
              isMonitoring
                ? 'bg-green-100 text-green-800'
                : 'bg-gray-100 text-gray-800'
            }`}
          >
            {isMonitoring ? 'Active' : 'Paused'}
          </button>
        </div>
      </div>

      {/* Current Clipboard */}
      <div className="mb-6">
        <div className="flex items-center text-gray-600 mb-2">
          <Copy size={16} className="mr-2" />
          <span className="font-medium">Current Clipboard</span>
        </div>
        <div className="p-3 bg-gray-50 rounded-lg border">
          <p className="text-sm font-mono break-words">
            {lastClipboard || 'Nothing copied yet...'}
          </p>
          {lastClipboard && (
            <button
              onClick={() => copyToClipboard(lastClipboard)}
              className="mt-2 px-3 py-1 text-xs bg-primary-100 text-primary-700 rounded hover:bg-primary-200 transition-colors flex items-center"
            >
              {copied ? <Check size={12} className="mr-1" /> : <Copy size={12} className="mr-1" />}
              {copied ? 'Copied!' : 'Copy Again'}
            </button>
          )}
        </div>
      </div>

      {/* History */}
      {history.length > 0 && (
        <div>
          <div className="flex items-center text-gray-600 mb-2">
            <Clock size={16} className="mr-2" />
            <span className="font-medium">Recent Clipboard Items</span>
          </div>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {history.map((item, index) => (
              <div
                key={index}
                className="p-3 bg-white border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="text-xs text-gray-500">
                    {new Date(item.timestamp).toLocaleTimeString()}
                  </span>
                  <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded">
                    {item.data.type}
                  </span>
                </div>
                <p className="text-sm font-mono truncate">
                  {item.data.content.substring(0, 100)}
                  {item.data.content.length > 100 && '...'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ClipboardMonitor;