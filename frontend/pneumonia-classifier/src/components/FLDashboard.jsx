import React, { useState, useEffect } from 'react';
import { Network, Database, Activity, RefreshCw, Cpu, Layers, ShieldCheck, Users, Play, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const FLDashboard = ({ flStatus, performanceHistory, onTriggerRound }) => {
  const [animating, setAnimating] = useState(false);
  const [mockClients, setMockClients] = useState([
    { id: 'hospital_01', name: 'General Hospital #01', type: 'Teaching Hospital', samples: 850, accuracy: '92.4%', status: 'Active', quality: 'High' },
    { id: 'hospital_02', name: 'Rural Clinic #02', type: 'Community Clinic', samples: 320, accuracy: '84.1%', status: 'Active', quality: 'Medium' },
    { id: 'hospital_03', name: 'Specialized Medical Center #03', type: 'Pulmonology Institute', samples: 940, accuracy: '94.8%', status: 'Active', quality: 'High' },
    { id: 'hospital_04', name: 'Metro Health Hospital #04', type: 'General Hospital', samples: 610, accuracy: '88.5%', status: 'Active', quality: 'High' },
    { id: 'hospital_05', name: 'Valley Regional Clinic #05', type: 'Emergency Center', samples: 450, accuracy: '86.7%', status: 'Active', quality: 'Medium' }
  ]);

  // Format performance history for Recharts
  const chartData = (performanceHistory && performanceHistory.length > 0)
    ? performanceHistory.map((item) => ({
        round: `R${item.round}`,
        accuracy: parseFloat((item.accuracy * 100).toFixed(1)),
        clients: item.num_clients
      }))
    : [
        { round: 'R1', accuracy: 78.5, clients: 5 },
        { round: 'R2', accuracy: 81.2, clients: 5 },
        { round: 'R3', accuracy: 83.8, clients: 5 },
        { round: 'R4', accuracy: 87.0, clients: 5 },
        { round: 'R5', accuracy: 89.4, clients: 5 },
        { round: 'R6', accuracy: 91.8, clients: 5 },
        { round: 'R7', accuracy: 93.2, clients: 5 },
        { round: 'R8', accuracy: 94.6, clients: 5 }
      ];

  const handleSimulateClick = () => {
    setAnimating(true);
    if (onTriggerRound) onTriggerRound();
    setTimeout(() => setAnimating(false), 3000);
  };

  const latestAcc = flStatus?.latest_accuracy
    ? (flStatus.latest_accuracy * 100).toFixed(1)
    : (chartData[chartData.length - 1]?.accuracy || 94.6);

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Top Telemetry Header */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
        
        <div className="glass-panel glass-card-cyan" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
              Training Rounds
            </span>
            <Activity size={18} color="#00F2FE" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#FFF', fontFamily: 'var(--font-mono)' }}>
            #{flStatus?.training_rounds || chartData.length}
          </div>
          <span style={{ fontSize: '0.7rem', color: '#34D399', fontWeight: 500 }}>
            ● FedAvg Model Synchronization Active
          </span>
        </div>

        <div className="glass-panel glass-card-emerald" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
              Global Accuracy
            </span>
            <TrendingUp size={18} color="#10B981" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#34D399', fontFamily: 'var(--font-mono)' }}>
            {latestAcc}%
          </div>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            ViT Global Model Convergence
          </span>
        </div>

        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
              Active Hospitals
            </span>
            <Users size={18} color="#4FACFE" />
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#FFF', fontFamily: 'var(--font-mono)' }}>
            {flStatus?.connected_clients || mockClients.length} Node Institutions
          </div>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            Localized Privacy Preserved
          </span>
        </div>

        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
              Privacy Protocol
            </span>
            <ShieldCheck size={18} color="#8B5CF6" />
          </div>
          <div style={{ fontSize: '1.3rem', fontWeight: 700, color: '#A78BFA', marginTop: '0.2rem' }}>
            FedAvg (Zero Data Leak)
          </div>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            HIPAA Compliant Distributed Weights
          </span>
        </div>

      </div>

      {/* Main Grid: Topology Map & Accuracy Curve */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem' }}>
        
        {/* Network Topology Visualization (5 cols) */}
        <div style={{ gridColumn: 'span 5' }} className="glass-panel">
          <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Network size={18} color="#00F2FE" /> Distributed Network Topology
            </h3>
            <button
              onClick={handleSimulateClick}
              disabled={animating}
              style={{
                padding: '0.35rem 0.75rem',
                borderRadius: '6px',
                border: 'none',
                background: 'linear-gradient(135deg, #00F2FE 0%, #4FACFE 100%)',
                color: '#070B14',
                fontSize: '0.75rem',
                fontWeight: 700,
                cursor: animating ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem'
              }}
            >
              <Play size={12} /> {animating ? 'Synchronizing...' : 'Trigger FL Sync'}
            </button>
          </div>

          <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', minHeight: '340px' }}>
            
            {/* Central Server Node */}
            <div style={{
              width: '90px',
              height: '90px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(0,242,254,0.2) 0%, rgba(15,23,42,0.9) 70%)',
              border: '2px solid #00F2FE',
              boxShadow: '0 0 25px rgba(0,242,254,0.4)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 2,
              animation: animating ? 'pulseGlow 1s infinite ease-in-out' : 'none'
            }}>
              <Database size={24} color="#00F2FE" />
              <span style={{ fontSize: '0.65rem', fontWeight: 800, color: '#FFF', marginTop: '0.2rem' }}>FED SERVER</span>
            </div>

            {/* Satellite Hospital Client Nodes */}
            <div style={{ position: 'absolute', width: '100%', height: '100%', pointerEvents: 'none' }}>
              {mockClients.map((client, idx) => {
                const angle = (idx / mockClients.length) * 2 * Math.PI - Math.PI / 2;
                const radius = 125;
                const x = Math.cos(angle) * radius;
                const y = Math.sin(angle) * radius;

                return (
                  <div
                    key={client.id}
                    style={{
                      position: 'absolute',
                      left: `calc(50% + ${x}px - 28px)`,
                      top: `calc(50% + ${y}px - 28px)`,
                      width: '56px',
                      height: '56px',
                      borderRadius: '50%',
                      background: 'rgba(15, 23, 42, 0.9)',
                      border: '1.5px solid rgba(79, 172, 254, 0.5)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                      pointerEvents: 'auto',
                      cursor: 'pointer'
                    }}
                    title={`${client.name} (${client.type})`}
                  >
                    <Cpu size={16} color="#4FACFE" />
                    <span style={{ fontSize: '0.55rem', color: 'var(--text-muted)', fontWeight: 600, marginTop: '2px' }}>
                      H#{idx+1}
                    </span>
                  </div>
                );
              })}
            </div>

            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8.5rem', textAlign: 'center' }}>
              Hospital nodes retain localized datasets while exchanging encrypted parameter updates with the FedAvg Server.
            </p>
          </div>
        </div>

        {/* Performance Chart (7 cols) */}
        <div style={{ gridColumn: 'span 7' }} className="glass-panel">
          <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <TrendingUp size={18} color="#10B981" /> Federated Learning Accuracy Progression Curve
            </h3>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              FedAvg Optimization
            </span>
          </div>

          <div style={{ padding: '1.25rem', height: '340px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAccuracy" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00F2FE" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#00F2FE" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="round" stroke="var(--text-dim)" fontSize={11} tickLine={false} />
                <YAxis domain={[60, 100]} stroke="var(--text-dim)" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(15, 23, 42, 0.95)',
                    border: '1px solid rgba(0, 242, 254, 0.3)',
                    borderRadius: '8px',
                    color: '#FFF',
                    fontSize: '0.8rem'
                  }}
                />
                <Area type="monotone" dataKey="accuracy" stroke="#00F2FE" strokeWidth={3} fillOpacity={1} fill="url(#colorAccuracy)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Hospital Nodes Table */}
      <div className="glass-panel" style={{ padding: '1.25rem' }}>
        <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Layers size={18} color="#00F2FE" /> Participating Healthcare Institutions & Client Metadata
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.75rem' }}>Client ID</th>
                <th style={{ padding: '0.75rem' }}>Institution Name</th>
                <th style={{ padding: '0.75rem' }}>Classification Type</th>
                <th style={{ padding: '0.75rem' }}>Local Dataset Volume</th>
                <th style={{ padding: '0.75rem' }}>Baseline Accuracy</th>
                <th style={{ padding: '0.75rem' }}>Data Quality</th>
                <th style={{ padding: '0.75rem' }}>Network State</th>
              </tr>
            </thead>
            <tbody>
              {mockClients.map((client) => (
                <tr key={client.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <td style={{ padding: '0.75rem', fontFamily: 'var(--font-mono)', color: '#00F2FE', fontWeight: 600 }}>
                    {client.id}
                  </td>
                  <td style={{ padding: '0.75rem', fontWeight: 600, color: '#FFF' }}>
                    {client.name}
                  </td>
                  <td style={{ padding: '0.75rem', color: 'var(--text-muted)' }}>
                    {client.type}
                  </td>
                  <td style={{ padding: '0.75rem', fontFamily: 'var(--font-mono)' }}>
                    {client.samples} X-rays
                  </td>
                  <td style={{ padding: '0.75rem', fontFamily: 'var(--font-mono)', color: '#34D399', fontWeight: 600 }}>
                    {client.accuracy}
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{
                      padding: '0.15rem 0.5rem',
                      borderRadius: '4px',
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      background: client.quality === 'High' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                      color: client.quality === 'High' ? '#34D399' : '#FBBF24',
                      border: `1px solid ${client.quality === 'High' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(245, 158, 11, 0.3)'}`
                    }}>
                      {client.quality}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ color: '#34D399', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10B981' }} />
                      Synced
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default FLDashboard;
