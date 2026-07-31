import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import DiagnosticStudio from './components/DiagnosticStudio';
import { checkSystemHealth, getFederatedStatus } from './services/api';

function App() {
  const [systemHealth, setSystemHealth] = useState(null);
  const [flStatus, setFlStatus] = useState(null);

  // Fetch metrics from backend
  const refreshMetrics = async () => {
    try {
      const health = await checkSystemHealth();
      setSystemHealth(health);

      const status = await getFederatedStatus();
      setFlStatus(status);
    } catch (err) {
      console.error("Error updating application metrics:", err);
    }
  };

  useEffect(() => {
    refreshMetrics();
    const interval = setInterval(refreshMetrics, 6000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Navigation Header */}
      <Navbar
        systemHealth={systemHealth}
        flStatus={flStatus}
      />

      {/* Main Content Area: Exclusive Diagnostic Studio */}
      <main style={{ flex: 1, padding: '1.5rem 1.5rem 3rem 1.5rem' }}>
        <DiagnosticStudio
          onScanComplete={refreshMetrics}
          flStatus={flStatus}
        />
      </main>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        background: 'rgba(7, 11, 20, 0.95)',
        padding: '1rem 1.5rem',
        fontSize: '0.78rem',
        color: 'var(--text-muted)',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <b>Fed Pneumo Care Enterprise</b> — Privacy-Preserving Vision Transformer (ViT) Diagnostic Studio
          </div>
          <div>
            Developed for Healthcare AI Deployment & TechExpo
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
