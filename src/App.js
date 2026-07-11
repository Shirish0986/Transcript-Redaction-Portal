import React, { useState } from 'react';
import './App.css';

export default function TranscriptRedactionPortal() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [activeTab, setActiveTab] = useState('redacted');

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    // Validate file type
    const validTypes = ['text/plain', 'application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!validTypes.includes(selectedFile.type)) {
      setError('Please upload a TXT, PDF, or DOCX file');
      return;
    }

    // Validate file size (10MB)
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('File size must be under 10MB');
      return;
    }

    setFile(selectedFile);
    setError('');
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file first');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('https://transcript-redaction-portal-4a9t.onrender.com/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Upload failed');
        setLoading(false);
        return;
      }

      if (data.success) {
        setResult(data);
        setActiveTab('redacted');
      } else {
        setError(data.error || 'Processing failed');
      }
    } catch (err) {
      setError(`Connection error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const downloadFile = (content, filename) => {
    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content));
    element.setAttribute('download', filename);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="redaction-portal">
      <header className="portal-header">
        <h1>Transcript Redaction Portal</h1>
        <p>Automatically remove sensitive information from call transcripts</p>
      </header>

      <main className="portal-main">
        {/* Upload Section */}
        <section className="upload-section">
          <div className="upload-card">
            <h2>Upload Transcript</h2>
            <form onSubmit={handleUpload} className="upload-form">
              <div className="file-input-wrapper">
                <input
                  type="file"
                  accept=".txt,.pdf,.docx"
                  onChange={handleFileSelect}
                  disabled={loading}
                  id="file-input"
                  className="file-input"
                />
                <label htmlFor="file-input" className="file-input-label">
                  {file ? (
                    <>
                      <span className="file-icon">📄</span>
                      <span className="file-name">{file.name}</span>
                    </>
                  ) : (
                    <>
                      <span className="file-icon">📥</span>
                      <span>Click to select or drag & drop</span>
                      <span className="file-hint">(TXT, PDF, DOCX)</span>
                    </>
                  )}
                </label>
              </div>

              {error && <div className="error-message">{error}</div>}

              <button 
                type="submit" 
                disabled={!file || loading}
                className="upload-button"
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Processing...
                  </>
                ) : (
                  'Upload & Process'
                )}
              </button>
            </form>
          </div>
        </section>

        {/* Results Section */}
        {result && (
          <section className="results-section">
            <div className="results-tabs">
              <button
                className={`tab ${activeTab === 'redacted' ? 'active' : ''}`}
                onClick={() => setActiveTab('redacted')}
              >
                Redacted Transcript
              </button>
              <button
                className={`tab ${activeTab === 'summary' ? 'active' : ''}`}
                onClick={() => setActiveTab('summary')}
              >
                Summary
              </button>
              <button
                className={`tab ${activeTab === 'keypoints' ? 'active' : ''}`}
                onClick={() => setActiveTab('keypoints')}
              >
                Key Points
              </button>
              <button
                className={`tab ${activeTab === 'audit' ? 'active' : ''}`}
                onClick={() => setActiveTab('audit')}
              >
                Audit Log
              </button>
            </div>

            {/* Redacted Transcript Tab */}
            {activeTab === 'redacted' && (
              <div className="tab-content">
                <div className="content-header">
                  <h3>Redacted Transcript</h3>
                  <button
                    className="download-btn"
                    onClick={() => downloadFile(result.redacted_transcript, 'redacted_transcript.txt')}
                  >
                    📥 Download
                  </button>
                </div>
                <div className="transcript-content">
                  {result.redacted_transcript.split('\n').map((line, idx) => (
                    <p key={idx}>{line || <br />}</p>
                  ))}
                </div>
              </div>
            )}

            {/* Summary Tab */}
            {activeTab === 'summary' && (
              <div className="tab-content">
                <div className="content-header">
                  <h3>Call Summary ({result.summary.split(' ').length} words)</h3>
                </div>
                <div className="summary-box">
                  {result.summary}
                </div>
              </div>
            )}

            {/* Key Points Tab */}
            {activeTab === 'keypoints' && (
              <div className="tab-content">
                <div className="content-header">
                  <h3>Key Points</h3>
                </div>
                <ul className="key-points-list">
                  {result.key_points && result.key_points.map((point, idx) => (
                    <li key={idx}>
                      <span className="point-number">{idx + 1}</span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Audit Log Tab */}
            {activeTab === 'audit' && (
              <div className="tab-content">
                <div className="content-header">
                  <h3>Redaction Audit Log</h3>
                  <span className="audit-count">{result.audit_log?.length || 0} items redacted</span>
                </div>
                <div className="audit-log">
                  {result.audit_log && result.audit_log.map((entry, idx) => (
                    <div key={idx} className="audit-entry">
                      <div className="audit-header">
                        <span className="audit-type">{entry.type}</span>
                        <span className="audit-placeholder">{entry.placeholder}</span>
                      </div>
                      <div className="audit-details">
                        <p><strong>Original:</strong> {entry.original}</p>
                        <p><strong>Reason:</strong> {entry.reason}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Info Section */}
        <section className="info-section">
          <div className="info-card">
            <h3>✨ How It Works</h3>
            <ol>
              <li>Upload a transcript (TXT, PDF, or DOCX)</li>
              <li>AI automatically detects and redacts PII</li>
              <li>Get a cleaned transcript + summary + key points</li>
              <li>Review the audit log to see what was removed</li>
            </ol>
          </div>

          <div className="info-card">
            <h3>🔒 What Gets Redacted</h3>
            <ul>
              <li>Names (people, companies, lawyers)</li>
              <li>Contact info (emails, phone numbers)</li>
              <li>Addresses and locations</li>
              <li>Financial figures & sensitive data</li>
              <li>Legal information</li>
            </ul>
          </div>

          <div className="info-card">
            <h3>🛡️ Privacy</h3>
            <ul>
              <li>Files are processed securely</li>
              <li>No PII is stored on servers</li>
              <li>Files are deleted after processing</li>
              <li>All data stays confidential</li>
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
}
