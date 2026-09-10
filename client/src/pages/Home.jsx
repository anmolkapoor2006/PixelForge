import { useState } from 'react';
import { Upload, Sparkles, CheckCircle, Loader2 } from 'lucide-react';
import axios from 'axios';

export default function Home() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, uploading, processing, success, error
  const [result, setResult] = useState(null);

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelected(e.target.files[0]);
    }
  };

  const handleFileSelected = async (selectedFile) => {
    setFile(selectedFile);
    setStatus('uploading');

    const formData = new FormData();
    // We determine the endpoint based on file type
    const isPdf = selectedFile.type === 'application/pdf';
    const fieldName = isPdf ? 'pdf' : 'image';
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    const uploadUrl = isPdf 
      ? `${API_BASE_URL}/api/pdfs/upload` 
      : `${API_BASE_URL}/api/images/upload`;
    
    formData.append(fieldName, selectedFile);

    try {
      // 1. Upload the file
      const uploadRes = await axios.post(uploadUrl, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const fileId = isPdf ? uploadRes.data.pdf.id : uploadRes.data.image.id;
      setStatus('processing');

      // 2. Process the file
      const processUrl = isPdf 
        ? `${API_BASE_URL}/api/pdfs/compress/${fileId}`
        : `${API_BASE_URL}/api/images/process/${fileId}`;
      
      const processRes = await axios.post(processUrl, {
        format: 'webp',
        quality: 80
      });

      const processedData = isPdf ? processRes.data.pdf : processRes.data.image;
      
      setResult({
        originalSize: (processedData.originalSize / 1024 / 1024).toFixed(2),
        compressedSize: (processedData.compressedSize / 1024 / 1024).toFixed(2),
        savings: Math.round((1 - (processedData.compressedSize / processedData.originalSize)) * 100) + '%',
        downloadUrl: `${API_BASE_URL}/uploads/${processedData.processedPath}`
      });
      setStatus('success');

    } catch (error) {
      console.error('Error processing file:', error);
      setStatus('error');
    }
  };

  const resetState = () => {
    setFile(null);
    setResult(null);
    setStatus('idle');
  };

  return (
    <div className="hero-container">
      <div className="badge">
        <Sparkles size={14} />
        New: AI v2 compression engine
      </div>

      <h1 className="hero-title">
        The ultimate <span className="gradient-text-italic">Image<br />Forge</span>
      </h1>
      
      <p className="hero-subtitle">
        Professional compression, editing, and optimization. Hand-crafted for developers and creators who demand perfection.
      </p>

      <div className="dropzone-container">
        {status === 'idle' && (
          <div 
            className="dropzone"
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => document.getElementById('file-upload').click()}
          >
            <div className="upload-icon-wrapper">
              <Upload size={24} />
            </div>
            <h3>Drop to Forge</h3>
            <p>JPEG, PNG, or WebP.<br />Up to 10MB of optimized perfection.</p>
            <input 
              id="file-upload" 
              type="file" 
              style={{ display: 'none' }} 
              onChange={handleFileChange} 
              accept="image/*,application/pdf"
            />
          </div>
        )}

        {(status === 'uploading' || status === 'processing') && (
          <div className="dropzone active" style={{ cursor: 'default' }}>
            <div className="upload-icon-wrapper" style={{ borderColor: 'var(--primary-glow)' }}>
              <Loader2 size={24} className="spin" color="var(--primary-glow)" />
            </div>
            <h3>{status === 'uploading' ? 'Uploading...' : 'Forging...'}</h3>
            <p>{file?.name}</p>
          </div>
        )}

        {status === 'success' && result && (
          <div className="result-card">
            <CheckCircle size={48} className="text-success" style={{ margin: '0 auto 1rem' }} />
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Optimized Perfection</h3>
            <p className="text-muted">{file?.name}</p>

            <div className="stats-grid">
              <div className="stat-item">
                <p>Original</p>
                <h4>{result.originalSize} MB</h4>
              </div>
              <div className="stat-item">
                <p>Forged</p>
                <h4 className="text-success">{result.compressedSize} MB</h4>
              </div>
              <div className="stat-item">
                <p>Savings</p>
                <h4 className="text-primary">{result.savings}</h4>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button className="btn-primary" style={{ background: 'rgba(255,255,255,0.1)', boxShadow: 'none' }} onClick={resetState}>
                FORGE ANOTHER
              </button>
              <a href={result.downloadUrl} download className="btn-primary" style={{ textDecoration: 'none' }}>
                DOWNLOAD
              </a>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="dropzone" style={{ borderColor: '#ef4444' }}>
            <h3 style={{ color: '#ef4444', marginBottom: '1rem' }}>Forging Failed</h3>
            <p>There was an error processing your file. Please try again.</p>
            <button className="btn-primary" style={{ marginTop: '1.5rem' }} onClick={resetState}>
              TRY AGAIN
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
