import React from 'react';
import { Activity, Server, Cpu, Database, CheckCircle, AlertTriangle, RefreshCw, Terminal, Globe } from 'lucide-react';
import { checkSystemHealth } from '../services/api';

const SystemHealth = ({ systemHealth, onRefresh }) => {
  const isGatewayOnline = systemHealth?.gateway === 'healthy';
  const isInferenceOnline = systemHealth?.services?.python_inference === 'connected';
  const isFLServerOnline = systemHealth?.services?.federated_server === 'connected';

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Header */}
      <div className="glass-panel" style={{ padding: '1.25rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={20} color="#00F2FE" /> Environment Health & Production API Gateway Inspector
          </h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Real-time status monitoring across Node.js proxy gateway, Flask ViT inference server, and Federated aggregator.
          </p>
        </div>

        <button
          onClick={onRefresh}
          style={{
            padding: '0.55rem 1.1rem',
            borderRadius: '8px',
            border: '1px solid rgba(0, 242, 254, 0.3)',
            background: 'rgba(0, 242, 254, 0.1)',
            color: '#00F2FE',
            fontWeight: 600,
            fontSize: '0.82rem',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem'
          }}
        >
          <RefreshCw size={14} /> Refresh Service Diagnostics
        </button>
      </div>

      {/* Service Health Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
        
        {/* Node.js API Gateway (Port 4000) */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Server size={20} color="#00F2FE" />
              <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Node.js API Gateway</h3>
            </div>
            <span style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', padding: '0.2rem 0.5rem', borderRadius: '4px', background: 'rgba(255,255,255,0.08)' }}>
              PORT 4000
            </span>
          </div>

          <div style={{
            padding: '0.85rem',
            borderRadius: '8px',
            background: isGatewayOnline ? 'rgba(16, 185, 129, 0.1)' : 'rgba(244, 63, 94, 0.1)',
            border: `1px solid ${isGatewayOnline ? 'rgba(16, 185, 129, 0.3)' : 'rgba(244, 63, 94, 0.3)'}`,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '1rem'
          }}>
            {isGatewayOnline ? <CheckCircle size={18} color="#10B981" /> : <AlertTriangle size={18} color="#F43F5E" />}
            <span style={{ fontWeight: 600, color: isGatewayOnline ? '#34D399' : '#FB7185', fontSize: '0.85rem' }}>
              {isGatewayOnline ? 'Operational & Proxying' : 'Offline / Standalone Direct Mode'}
            </span>
          </div>

          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
            <p>● Express.js security headers enabled (Helmet)</p>
            <p>● CORS headers configured for production deployment</p>
            <p>● Multipart form stream proxying to Flask PyTorch server</p>
          </div>
        </div>

        {/* Python ViT Inference Backend (Port 5000) */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Cpu size={20} color="#4FACFE" />
              <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>Python ViT Inference</h3>
            </div>
            <span style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', padding: '0.2rem 0.5rem', borderRadius: '4px', background: 'rgba(255,255,255,0.08)' }}>
              PORT 5000
            </span>
          </div>

          <div style={{
            padding: '0.85rem',
            borderRadius: '8px',
            background: isInferenceOnline ? 'rgba(16, 185, 129, 0.1)' : 'rgba(244, 63, 94, 0.1)',
            border: `1px solid ${isInferenceOnline ? 'rgba(16, 185, 129, 0.3)' : 'rgba(244, 63, 94, 0.3)'}`,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '1rem'
          }}>
            {isInferenceOnline ? <CheckCircle size={18} color="#10B981" /> : <AlertTriangle size={18} color="#F43F5E" />}
            <span style={{ fontWeight: 600, color: isInferenceOnline ? '#34D399' : '#FB7185', fontSize: '0.85rem' }}>
              {isInferenceOnline ? 'Model Loaded & Ready' : 'Python Server Unreachable'}
            </span>
          </div>

          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
            <p>● HuggingFace: <code>lxyuan/vit-xray-pneumonia-classification</code></p>
            <p>● Attention map tensor extractor active</p>
            <p>● PyTorch CPU/GPU inference engine online</p>
          </div>
        </div>

        {/* Python Federated Aggregator (Port 5001) */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Database size={20} color="#8B5CF6" />
              <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>FL Aggregation Server</h3>
            </div>
            <span style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', padding: '0.2rem 0.5rem', borderRadius: '4px', background: 'rgba(255,255,255,0.08)' }}>
              PORT 5001
            </span>
          </div>

          <div style={{
            padding: '0.85rem',
            borderRadius: '8px',
            background: isFLServerOnline ? 'rgba(16, 185, 129, 0.1)' : 'rgba(244, 63, 94, 0.1)',
            border: `1px solid ${isFLServerOnline ? 'rgba(16, 185, 129, 0.3)' : 'rgba(244, 63, 94, 0.3)'}`,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '1rem'
          }}>
            {isFLServerOnline ? <CheckCircle size={18} color="#10B981" /> : <AlertTriangle size={18} color="#F43F5E" />}
            <span style={{ fontWeight: 600, color: isFLServerOnline ? '#34D399' : '#FB7185', fontSize: '0.85rem' }}>
              {isFLServerOnline ? 'FedAvg Server Active' : 'FL Server Unreachable'}
            </span>
          </div>

          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
            <p>● SQLite DB persistence: <code>federated_history.db</code></p>
            <p>● FedAvg weighted parameter aggregator active</p>
            <p>● Hospital node registration endpoint live</p>
          </div>
        </div>

      </div>

      {/* Production API Documentation Table */}
      <div className="glass-panel" style={{ padding: '1.25rem' }}>
        <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Terminal size={18} color="#00F2FE" /> Live Production API Endpoint Registry
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.75rem' }}>Method</th>
                <th style={{ padding: '0.75rem' }}>Node Gateway Endpoint</th>
                <th style={{ padding: '0.75rem' }}>Target Microservice</th>
                <th style={{ padding: '0.75rem' }}>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <td style={{ padding: '0.75rem', fontWeight: 700, color: '#34D399' }}>POST</td>
                <td style={{ padding: '0.75rem', fontFamily: 'var(--font-mono)', color: '#00F2FE' }}>/api/classify</td>
                <td style={{ padding: '0.75rem', color: 'var(--text-muted)' }}>Python Flask (Port 5000)</td>
                <td style={{ padding: '0.75rem', color: 'var(--text-muted)' }}>Upload X-Ray for ViT classification & base64 attention map overlay</td>
              </tr>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <td style={{ padding: '0.75rem', fontWeight: 700, color: '#60A5FA' }}>GET</td>
                <td style={{ padding: '0.75rem', fontFamily: 'var(--font-mono)', color: '#00F2FE' }}>/api/federated/status</td>
                <td style={{ padding: '0.75rem', color: 'var(--text-muted)' }}>Python FL Server (Port 5001)</td>
                <td style={{ padding: '0.75rem', color: 'var(--text-muted)' }}>Fetch current training rounds, connected hospital nodes, latest accuracy</td>
              </tr>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <td style={{ padding: '0.75rem', fontWeight: 700, color: '#60A5FA' }}>GET</td>
                <td style={{ padding: '0.75rem', fontFamily: 'var(--font-mono)', color: '#00F2FE' }}>/api/federated/performance</td>
                <td style={{ padding: '0.75rem', color: 'var(--text-muted)' }}>Python FL Server (Port 5001)</td>
                <td style={{ padding: '0.75rem', color: 'var(--text-muted)' }}>Historical FL round-by-round accuracy metrics</td>
              </tr>
              <tr>
                <td style={{ padding: '0.75rem', fontWeight: 700, color: '#60A5FA' }}>GET</td>
                <td style={{ padding: '0.75rem', fontFamily: 'var(--font-mono)', color: '#00F2FE' }}>/health</td>
                <td style={{ padding: '0.75rem', color: 'var(--text-muted)' }}>Node Gateway (Port 4000)</td>
                <td style={{ padding: '0.75rem', color: 'var(--text-muted)' }}>Unified stack health check and upstream service ping</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default SystemHealth;
