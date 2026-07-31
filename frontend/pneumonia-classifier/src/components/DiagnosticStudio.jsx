import React, { useState, useRef } from 'react';
import { Upload, Eye, Zap, Layers, RefreshCw, AlertTriangle, CheckCircle, FileText, Sliders, Shield, Sparkles } from 'lucide-react';
import { classifyXrayImage } from '../services/api';

// Sample base64 demo placeholder images for quick instant testing without file upload
const SAMPLE_NORMAL_XRAY = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

const DiagnosticStudio = ({ onScanComplete, flStatus }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  // X-Ray Control States
  const [zoom, setZoom] = useState(1);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [invert, setInvert] = useState(false);
  const [attentionOpacity, setAttentionOpacity] = useState(60);
  const [includeAttention, setIncludeAttention] = useState(true);

  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file) => {
    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setResult(null);
    setError(null);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;

    setLoading(true);
    setError(null);

    try {
      const data = await classifyXrayImage(selectedFile, includeAttention);
      setResult(data);
      if (onScanComplete) onScanComplete(data);
    } catch (err) {
      console.error("Classification error:", err);
      setError("Failed to process X-ray. Please ensure the Python ViT backend on port 5000 is active.");
    } finally {
      setLoading(false);
    }
  };

  // Preset Sample loader helper
  const loadPresetSample = async (type) => {
    // Generate SVG binary image representing chest X-ray
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    
    // Background gradient for X-ray
    const grad = ctx.createRadialGradient(200, 200, 20, 200, 200, 200);
    grad.addColorStop(0, '#333');
    grad.addColorStop(1, '#050505');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 400, 400);

    // Rib cage structure simulation
    ctx.strokeStyle = type === 'pneumonia' ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(140, 200, 70, 0.2 * Math.PI, 1.8 * Math.PI);
    ctx.arc(260, 200, 70, 1.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();

    if (type === 'pneumonia') {
      // Infiltrate opacity patch
      const opacityGrad = ctx.createRadialGradient(260, 220, 5, 260, 220, 55);
      opacityGrad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
      opacityGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = opacityGrad;
      ctx.beginPath();
      ctx.arc(260, 220, 55, 0, Math.PI * 2);
      ctx.fill();
    }

    canvas.toBlob((blob) => {
      const file = new File([blob], `${type}_sample_xray.png`, { type: 'image/png' });
      processFile(file);
    }, 'image/png');
  };

  const topPrediction = result?.result?.[0];
  const isPneumonia = topPrediction?.label?.toLowerCase().includes('pneumonia');
  const confidenceScore = (topPrediction?.score ? (topPrediction.score * 100).toFixed(1) : 0);

  return (
    <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Top Banner */}
      <div className="glass-panel" style={{ padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={20} className="text-gradient-cyan" />
            AI Diagnostic & ViT Attention Studio
          </h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Upload chest radiograph scans for Vision Transformer classification & self-attention explainability maps.
          </p>
        </div>

        {/* Preset Sample Quick Loaders */}
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 }}>Presets:</span>
          <button
            onClick={() => loadPresetSample('normal')}
            style={{
              padding: '0.4rem 0.75rem',
              borderRadius: '8px',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              background: 'rgba(16, 185, 129, 0.1)',
              color: '#34D399',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Normal Sample
          </button>
          <button
            onClick={() => loadPresetSample('pneumonia')}
            style={{
              padding: '0.4rem 0.75rem',
              borderRadius: '8px',
              border: '1px solid rgba(244, 63, 94, 0.3)',
              background: 'rgba(244, 63, 94, 0.1)',
              color: '#FB7185',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Pneumonia Sample
          </button>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem' }}>
        
        {/* Left Column: Upload & Image Viewer Controls (7 cols) */}
        <div style={{ gridColumn: 'span 7' }} className="glass-panel">
          <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Eye size={18} color="#00F2FE" />
              Radiographs Inspection Canvas
            </h3>
            
            {/* View Reset */}
            {previewUrl && (
              <button
                onClick={() => { setZoom(1); setBrightness(100); setContrast(100); setInvert(false); }}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem' }}
              >
                <RefreshCw size={14} /> Reset View
              </button>
            )}
          </div>

          <div style={{ padding: '1.25rem' }}>
            {!previewUrl ? (
              /* Dropzone */
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                style={{
                  border: '2px dashed rgba(0, 242, 254, 0.3)',
                  borderRadius: '12px',
                  padding: '3.5rem 1.5rem',
                  textAlign: 'center',
                  cursor: 'pointer',
                  background: 'rgba(0, 242, 254, 0.02)',
                  transition: 'all 0.3s ease'
                }}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept="image/*"
                  style={{ display: 'none' }}
                />
                <div style={{
                  width: '60px',
                  height: '60px',
                  borderRadius: '50%',
                  background: 'rgba(0, 242, 254, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 1rem auto'
                }}>
                  <Upload size={28} color="#00F2FE" />
                </div>
                <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                  Drop Chest Radiograph or Click to Upload
                </h4>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Supports DICOM exports, PNG, JPG, or JPEG scans up to 16MB
                </p>
              </div>
            ) : (
              /* Image Workspace Canvas */
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="xray-canvas-container" style={{ minHeight: '380px', maxHeight: '450px' }}>
                  <img
                    src={previewUrl}
                    alt="X-ray preview"
                    style={{
                      maxWidth: '100%',
                      maxHeight: '430px',
                      objectFit: 'contain',
                      transform: `scale(${zoom})`,
                      filter: `brightness(${brightness}%) contrast(${contrast}%) ${invert ? 'invert(100%)' : ''}`,
                      transition: 'filter 0.2s ease'
                    }}
                  />
                  {loading && (
                    <div style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'rgba(7, 11, 20, 0.8)',
                      backdropFilter: 'blur(4px)',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.75rem'
                    }}>
                      <div className="scan-line" />
                      <div style={{
                        width: '40px',
                        height: '40px',
                        border: '3px solid rgba(0, 242, 254, 0.2)',
                        borderTopColor: '#00F2FE',
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite'
                      }} />
                      <p style={{ fontSize: '0.85rem', fontWeight: 600, color: '#00F2FE' }}>
                        Computing ViT Self-Attention Tensors...
                      </p>
                    </div>
                  )}
                </div>

                {/* X-Ray Image Fine Controls */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '0.75rem',
                  padding: '0.75rem',
                  background: 'rgba(15, 23, 42, 0.8)',
                  borderRadius: '10px',
                  border: '1px solid var(--border-subtle)'
                }}>
                  <div>
                    <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem' }}>
                      Zoom ({Math.round(zoom * 100)}%)
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="2.5"
                      step="0.1"
                      value={zoom}
                      onChange={(e) => setZoom(parseFloat(e.target.value))}
                      style={{ width: '100%', accentColor: '#00F2FE' }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem' }}>
                      Brightness ({brightness}%)
                    </label>
                    <input
                      type="range"
                      min="50"
                      max="150"
                      value={brightness}
                      onChange={(e) => setBrightness(parseInt(e.target.value))}
                      style={{ width: '100%', accentColor: '#00F2FE' }}
                    />
                  </div>

                  <div>
                    <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.2rem' }}>
                      Contrast ({contrast}%)
                    </label>
                    <input
                      type="range"
                      min="50"
                      max="150"
                      value={contrast}
                      onChange={(e) => setContrast(parseInt(e.target.value))}
                      style={{ width: '100%', accentColor: '#00F2FE' }}
                    />
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button
                    onClick={() => setInvert(!invert)}
                    style={{
                      flex: 1,
                      padding: '0.65rem',
                      borderRadius: '8px',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      background: invert ? 'rgba(0, 242, 254, 0.2)' : 'rgba(15, 23, 42, 0.9)',
                      color: invert ? '#00F2FE' : 'var(--text-main)',
                      fontWeight: 600,
                      fontSize: '0.8rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.35rem'
                    }}
                  >
                    <Sliders size={14} /> Invert Contrast
                  </button>

                  <button
                    onClick={handleAnalyze}
                    disabled={loading}
                    style={{
                      flex: 2,
                      padding: '0.65rem 1.25rem',
                      borderRadius: '8px',
                      border: 'none',
                      background: 'linear-gradient(135deg, #00F2FE 0%, #4FACFE 100%)',
                      color: '#070B14',
                      fontWeight: 700,
                      fontSize: '0.85rem',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '0.5rem',
                      boxShadow: '0 0 15px rgba(0, 242, 254, 0.3)'
                    }}
                  >
                    <Zap size={16} /> {loading ? 'Analyzing...' : 'Run Vision Transformer Scan'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Diagnostic & XAI Attention Results (5 cols) */}
        <div style={{ gridColumn: 'span 5', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Diagnostic Result Card */}
          <div className="glass-panel" style={{ padding: '1.25rem' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileText size={18} color="#00F2FE" /> Diagnostic Verdict & Confidence
            </h3>

            {error && (
              <div style={{
                padding: '0.75rem',
                borderRadius: '8px',
                background: 'rgba(244, 63, 94, 0.1)',
                border: '1px solid rgba(244, 63, 94, 0.3)',
                color: '#FB7185',
                fontSize: '0.8rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <AlertTriangle size={16} /> {error}
              </div>
            )}

            {!result && !error && (
              <div style={{ padding: '2.5rem 1rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                <p style={{ fontSize: '0.85rem' }}>
                  No scan analyzed yet. Upload or select a sample X-ray radiograph and click <b>Run Vision Transformer Scan</b>.
                </p>
              </div>
            )}

            {result && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* Result Status Banner */}
                <div style={{
                  padding: '1rem',
                  borderRadius: '12px',
                  background: isPneumonia ? 'rgba(244, 63, 94, 0.12)' : 'rgba(16, 185, 129, 0.12)',
                  border: `1px solid ${isPneumonia ? 'rgba(244, 63, 94, 0.4)' : 'rgba(16, 185, 129, 0.4)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    {isPneumonia ? (
                      <AlertTriangle size={28} color="#F43F5E" />
                    ) : (
                      <CheckCircle size={28} color="#10B981" />
                    )}
                    <div>
                      <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: isPneumonia ? '#FB7185' : '#34D399' }}>
                        {topPrediction?.label?.toUpperCase()}
                      </h4>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Primary ViT Classification Verdict
                      </p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', fontFamily: 'var(--font-mono)' }}>
                    <div style={{ fontSize: '1.35rem', fontWeight: 800, color: isPneumonia ? '#F43F5E' : '#10B981' }}>
                      {confidenceScore}%
                    </div>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-dim)' }}>CONFIDENCE</span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                    <span>Certainty Level</span>
                    <span>{confidenceScore}%</span>
                  </div>
                  <div style={{ height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${confidenceScore}%`,
                      background: isPneumonia ? 'linear-gradient(90deg, #F43F5E, #FB7185)' : 'linear-gradient(90deg, #10B981, #34D399)',
                      borderRadius: '4px',
                      transition: 'width 0.6s ease'
                    }} />
                  </div>
                </div>

                {/* Classification Breakdown Table */}
                <div style={{ background: 'rgba(15, 23, 42, 0.7)', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Multi-Class Confidence Probabilities
                  </div>
                  {result?.result?.map((pred, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.35rem 0', borderBottom: idx < result.result.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none', fontSize: '0.8rem' }}>
                      <span style={{ fontWeight: 500, color: pred.label === topPrediction?.label ? '#FFF' : 'var(--text-muted)' }}>
                        {pred.label}
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: pred.label === topPrediction?.label ? '#00F2FE' : 'var(--text-muted)' }}>
                        {(pred.score * 100).toFixed(2)}%
                      </span>
                    </div>
                  ))}
                </div>

                {/* Model Telemetry */}
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, padding: '0.5rem', background: 'rgba(0, 242, 254, 0.05)', borderRadius: '6px', border: '1px solid rgba(0, 242, 254, 0.15)', fontSize: '0.7rem' }}>
                    <span style={{ color: 'var(--text-muted)', display: 'block' }}>MODEL ARCHITECTURE</span>
                    <span style={{ color: '#00F2FE', fontWeight: 600 }}>Vision Transformer (ViT)</span>
                  </div>
                  <div style={{ flex: 1, padding: '0.5rem', background: 'rgba(16, 185, 129, 0.05)', borderRadius: '6px', border: '1px solid rgba(16, 185, 129, 0.15)', fontSize: '0.7rem' }}>
                    <span style={{ color: 'var(--text-muted)', display: 'block' }}>FEDERATED STATE</span>
                    <span style={{ color: '#34D399', fontWeight: 600 }}>Round #{flStatus?.training_rounds || 0} Synced</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Attention Heatmap Visualization (Only rendered when attention output is generated) */}
          {result?.attention_visualization && (
            <div className="glass-panel" style={{ padding: '1.25rem' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Layers size={18} color="#00F2FE" /> ViT Attention Heatmap Overlay (XAI)
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ position: 'relative', borderRadius: '10px', overflow: 'hidden', background: '#020408', display: 'flex', justifyContent: 'center' }}>
                  <img
                    src={`data:image/png;base64,${result.attention_visualization}`}
                    alt="ViT Attention Map Overlay"
                    style={{ maxWidth: '100%', maxHeight: '280px', objectFit: 'contain' }}
                  />
                </div>
                <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                  <b>Explainable AI Insight:</b> High-intensity regions (red/amber) indicate spatial tokens that dominated the Transformer's self-attention matrix during feature extraction.
                </p>
              </div>
            </div>
          )}


        </div>

      </div>
    </div>
  );
};

export default DiagnosticStudio;
