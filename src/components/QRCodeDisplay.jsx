import { useEffect, useState } from 'react';
import QRCode from 'qrcode.react';

const QRCodeDisplay = ({ sessionId, serverUrl }) => {
  const [qrCodeData, setQrCodeData] = useState('');

  useEffect(() => {
    // Generate the data for the QR code
    const data = JSON.stringify({
      sessionId,
      serverUrl,
      timestamp: Date.now()
    });
    setQrCodeData(data);
  }, [sessionId, serverUrl]);

  if (!qrCodeData) return null;

  return (
    <div>
      <h3>Scan this QR code to join the session</h3>
      <QRCode value={qrCodeData} size={256} />
      <p>Session ID: {sessionId}</p>
    </div>
  );
};

export default QRCodeDisplay;