import React, { useState, useEffect } from 'react';
import { welcomeService } from '../../services/api';

interface WelcomeData {
  message: string;
}

interface TestConnectionData {
  message: string;
}

const Welcome: React.FC = () => {
  const [message, setMessage] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    fetchWelcomeMessage();
  }, []);

  const fetchWelcomeMessage = async (): Promise<void> => {
    try {
      setLoading(true);
      const data: WelcomeData = await welcomeService.getWelcomeMessage();
      setMessage(data.message);
      setError('');
    } catch (err) {
      setError('Failed to fetch welcome message. Make sure the backend is running.');
      console.error('API Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const testConnection = async (): Promise<void> => {
    try {
      const data: TestConnectionData = await welcomeService.testConnection();
      alert(`Connection successful! Message: ${data.message}`);
    } catch (err) {
      alert('Failed to connect to backend. Please check if server is running.');
    }
  };

  if (loading) {
    return <div>Loading welcome message...</div>;
  }

  if (error) {
    return (
      <div style={{ color: 'red' }}>
        <p>{error}</p>
        <button onClick={fetchWelcomeMessage}>Retry</button>
        <button onClick={testConnection}>Test Connection</button>
      </div>
    );
  }

  return (
    <div style={{ textAlign: 'center', marginTop: '50px' }}>
      <h1>{message}</h1>
      <button onClick={testConnection}>Test Backend Connection</button>
    </div>
  );
};

export default Welcome;