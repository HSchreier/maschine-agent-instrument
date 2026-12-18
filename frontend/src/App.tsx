import { useEffect, useState } from 'react';
import { checkStatus } from './services/api';
import { Layout } from './components/Layout';
import { MaschineGenerator } from './components/MaschineGenerator';
import './styles/global.css';

export default function App() {
  const [backendStatus, setBackendStatus] = useState<'connected' | 'error' | 'checking'>('checking');

  useEffect(() => {
    checkStatus()
      .then(() => setBackendStatus('connected'))
      .catch(() => setBackendStatus('error'));
  }, []);

  return (
    <Layout>
      {backendStatus === 'error' && (
        <div
          style={{
            padding: '16px 20px',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid var(--color-error)',
            borderRadius: '6px',
            color: 'var(--color-error)',
            marginBottom: '24px',
            fontSize: '14px',
          }}
        >
          ⚠️ Backend connection failed. Some features may not work.
        </div>
      )}

      {backendStatus === 'connected' && (
        <div
          style={{
            padding: '12px 16px',
            backgroundColor: 'rgba(34, 197, 94, 0.1)',
            border: '1px solid var(--color-success)',
            borderRadius: '6px',
            color: 'var(--color-success)',
            marginBottom: '24px',
            fontSize: '12px',
          }}
        >
          ✅ Backend connected
        </div>
      )}

      <MaschineGenerator />
    </Layout>
  );
}
