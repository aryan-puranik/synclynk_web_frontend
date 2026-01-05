const ConnectionStatus = ({ status, sessionId, deviceCount }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'connected':
        return 'green';
      case 'connecting':
        return 'orange';
      case 'disconnected':
        return 'red';
      default:
        return 'gray';
    }
  };

  return (
    <div style={{ marginBottom: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <div
          style={{
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            backgroundColor: getStatusColor(),
            marginRight: '10px'
          }}
        />
        <span>Status: {status}</span>
      </div>
      {sessionId && (
        <div>
          <p>Session ID: {sessionId}</p>
          <p>Connected devices: {deviceCount}</p>
        </div>
      )}
    </div>
  );
};

export default ConnectionStatus;