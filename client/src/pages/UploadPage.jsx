import { useState } from 'react';
import { UploadCloud, CheckCircle, File as FileIcon, Loader } from 'lucide-react';
import axios from 'axios';

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState(null);

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const processFile = async () => {
    if (!file) return;
    setProcessing(true);

    const formData = new FormData();
    const isPdf = file.type === 'application/pdf';
    const fieldName = isPdf ? 'pdf' : 'image';
    const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    const uploadUrl = isPdf 
      ? `${API_BASE_URL}/api/pdfs/upload` 
      : `${API_BASE_URL}/api/images/upload`;
    
    formData.append(fieldName, file);

    try {
      // 1. Upload the file
      const uploadRes = await axios.post(uploadUrl, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      const fileId = isPdf ? uploadRes.data.pdf.id : uploadRes.data.image.id;

      // 2. Process the file
      const processUrl = isPdf 
        ? `${API_BASE_URL}/api/pdfs/compress/${fileId}`
        : `${API_BASE_URL}/api/images/process/${fileId}`;
      
      const processRes = await axios.post(processUrl, {
        format: 'webp',
        quality: 80
      });

      const processedData = isPdf ? processRes.data.pdf : processRes.data.image;
      
      setProcessing(false);
      setResult({
        originalSize: (processedData.originalSize / 1024 / 1024).toFixed(2),
        compressedSize: (processedData.compressedSize / 1024 / 1024).toFixed(2),
        savings: Math.round((1 - (processedData.compressedSize / processedData.originalSize)) * 100) + '%',
        downloadUrl: `${API_BASE_URL}/uploads/${processedData.processedPath}`
      });

    } catch (error) {
      console.error('Error processing file:', error);
      setProcessing(false);
      // fallback or error state could be handled here
    }
  };

  return (
    <div className="glass-panel" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h2 className="mb-4 text-center">Process Media</h2>
      
      {!result ? (
        <>
          <div 
            className="uploader-area mb-4"
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => document.getElementById('file-upload').click()}
          >
            {file ? (
              <>
                <FileIcon size={48} className="uploader-icon" />
                <h3 className="mb-1">{file.name}</h3>
                <p className="text-muted">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              </>
            ) : (
              <>
                <UploadCloud size={48} className="uploader-icon" />
                <h3 className="mb-1">Drag & Drop your file here</h3>
                <p className="text-muted">Supports Images (PNG, JPG, WebP) and PDF documents.</p>
              </>
            )}
            <input 
              id="file-upload" 
              type="file" 
              style={{ display: 'none' }} 
              onChange={handleFileChange} 
              accept="image/*,application/pdf"
            />
          </div>

          <div className="text-center">
            <button 
              className="btn" 
              onClick={processFile} 
              disabled={!file || processing}
              style={{ width: '100%', maxWidth: '300px' }}
            >
              {processing ? (
                <><Loader size={18} className="spin" /> Compressing...</>
              ) : (
                'Start Compression'
              )}
            </button>
          </div>
        </>
      ) : (
        <div className="text-center fade-in">
          <CheckCircle size={64} style={{ color: '#10b981', margin: '0 auto 1rem auto' }} />
          <h2 className="mb-2">Compression Complete!</h2>
          
          <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', margin: '2rem 0' }}>
            <div>
              <p className="text-muted text-sm">Original Size</p>
              <h3>{result.originalSize} MB</h3>
            </div>
            <div>
              <p className="text-muted text-sm">New Size</p>
              <h3 style={{ color: '#10b981' }}>{result.compressedSize} MB</h3>
            </div>
            <div>
              <p className="text-muted text-sm">Space Saved</p>
              <h3 style={{ color: '#3b82f6' }}>{result.savings}</h3>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button className="btn" onClick={() => { setFile(null); setResult(null); }}>
              Process Another File
            </button>
            <a href={result.downloadUrl} download className="btn btn-secondary" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
              Download File
            </a>
          </div>
        </div>
      )}
      <style dangerouslySetInnerHTML={{__html: `
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}} />
    </div>
  );
}
