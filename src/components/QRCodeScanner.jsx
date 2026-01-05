import { useState, useCallback } from 'react';
import { Scanner } from '@yudiel/react-qr-scanner';

const QRCodeScanner = ({ onScan }) => {
  const [error, setError] = useState(null);

  // Use useCallback to prevent unnecessary re-renders of the scanner component
  const handleDecode = useCallback((result) => {
    if (!result) return;

    try {
      // The new package returns the result object; the text is directly in 'result' 
      // or accessible via result if it's a string, depending on the version.
      const parsedData = JSON.parse(result);

      if (parsedData.sessionId) {
        onScan(parsedData.sessionId);
        setError(null); // Clear errors on success
      } else {
        setError('Invalid QR code: No session ID found');
      }
    } catch (err) {
      setError('Invalid QR code format');
    }
  }, [onScan]);

  const handleError = useCallback((err) => {
    console.error("Scanner Error:", err);
    setError('Camera access denied or hardware error');
  }, []);

  return (
    <div style={{ width: '100%', maxWidth: '400px', margin: '0 auto' }}>
      <Scanner
        onDecode={handleDecode}
        onError={handleError}
        // constraints facilitates choosing back/front camera
        constraints={{ facingMode: 'environment' }} 
        scanDelay={300}
      />
      
      {error && (
        <p style={{ 
          color: 'red', 
          textAlign: 'center', 
          fontWeight: 'bold',
          marginTop: '10px' 
        }}>
          {error}
        </p>
      )}
    </div>
  );
};

export default QRCodeScanner;