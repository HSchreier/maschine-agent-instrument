/**
 * App: Root component for Maschine Agent Instrument
 *
 * This will be replaced with real layout components in Phase 2.
 * For now, it's a placeholder to verify the build works.
 */

import { useEffect, useState } from 'react';
import { checkStatus } from './services/api';
import './styles/global.css';

export default function App() {
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkStatus()
      .then(() => setStatus('✅ Backend connected'))
      .catch(() => setError('❌ Backend not responding'));
  }, []);

  return (
    <div style={{ padding: '24px', fontFamily: 'var(--font-sans)' }}>
      <h1 style={{ color: 'var(--color-primary)' }}>
        🎛️ Maschine Agent Instrument
      </h1>
      <p style={{ color: 'var(--color-text-secondary)' }}>
        Phase 1 Foundation: Ready for Phase 2 Components
      </p>

      {status && (
        <div style={{ color: 'var(--color-success)', margin: '16px 0' }}>
          {status}
        </div>
      )}

      {error && (
        <div style={{ color: 'var(--color-error)', margin: '16px 0' }}>
          {error}
        </div>
      )}

      <p style={{ color: 'var(--color-text-muted)', fontSize: '12px', marginTop: '32px' }}>
        Real components coming in Phase 2:
        <br />
        • MaschineGenerator (pattern generation)
        <br />
        • ExpansionBrowser (114 expansions library)
        <br />
        • ProjectGuideViewer (6-step walkthrough)
        <br />
        • Responsive layouts (desktop, tablet, mobile)
      </p>
    </div>
  );
}
