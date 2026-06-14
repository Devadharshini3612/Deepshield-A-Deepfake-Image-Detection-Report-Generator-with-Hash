import React, { useState, useEffect } from 'react';
import './CaseList.css';

function CaseList() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedCase, setSelectedCase] = useState(null);

  useEffect(() => {
    fetchCases();
  }, []);

  const fetchCases = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/cases');
      const data = await response.json();
      setCases(data.cases || []);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching cases:', error);
      setLoading(false);
    }
  };

  const downloadReport = async (caseId) => {
    try {
      const response = await fetch(
        `http://localhost:8000/api/download-report/${caseId}`
      );
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cybercrime_report_${caseId}.pdf`;
      a.click();
    } catch (error) {
      console.error('Error downloading report:', error);
    }
  };

  const exportEvidence = async (caseId) => {
    try {
      const response = await fetch(
        `http://localhost:8000/api/export-evidence/${caseId}`
      );
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `evidence_${caseId}.zip`;
      a.click();
      alert('Evidence package downloaded successfully!');
    } catch (error) {
      console.error('Error exporting evidence:', error);
      alert('Failed to export evidence');
    }
  };

  const submitFeedback = async (caseId, isCorrect) => {
    try {
      const comment = prompt(
        isCorrect 
          ? 'Thank you! Any additional comments? (optional)' 
          : 'Please describe why this detection was incorrect:'
      );
      
      const response = await fetch(
        `http://localhost:8000/api/feedback/${caseId}?is_correct=${isCorrect}&user_comment=${encodeURIComponent(comment || '')}`,
        { method: 'POST' }
      );
      
      const data = await response.json();
      alert(data.message || 'Feedback submitted successfully!');
      fetchCases(); // Refresh cases
    } catch (error) {
      console.error('Error submitting feedback:', error);
      alert('Failed to submit feedback');
    }
  };

  const viewCaseDetails = async (caseItem) => {
    try {
      const response = await fetch(`http://localhost:8000/api/evidence/${caseItem.case_id}`);
      const evidence = await response.json();
      setSelectedCase(evidence);
    } catch (error) {
      console.error('Error fetching case details:', error);
    }
  };

  const filteredCases = cases.filter(c => {
    if (filter === 'all') return true;
    if (filter === 'deepfake') return c.detection_result?.is_deepfake;
    if (filter === 'reported') return c.reported;
    return true;
  });

  if (loading) {
    return <div className="loading">Loading cases...</div>;
  }

  return (
    <div className="case-list">
      <div className="case-list-header">
        <h2>Detection Cases</h2>
        <div className="filters">
          <button 
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            All ({cases.length})
          </button>
          <button 
            className={filter === 'deepfake' ? 'active' : ''}
            onClick={() => setFilter('deepfake')}
          >
            Deepfakes
          </button>
          <button 
            className={filter === 'reported' ? 'active' : ''}
            onClick={() => setFilter('reported')}
          >
            Reported
          </button>
        </div>
      </div>

      <div className="cases-table">
        <table>
          <thead>
            <tr>
              <th>Case ID</th>
              <th>Timestamp</th>
              <th>Type</th>
              <th>Confidence</th>
              <th>Source</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCases.map(caseItem => (
              <tr key={caseItem.case_id}>
                <td className="case-id">{caseItem.case_id.substring(0, 8)}...</td>
                <td>{new Date(caseItem.timestamp).toLocaleString()}</td>
                <td>
                  <span className="type-badge">
                    {caseItem.detection_result?.type || 'Unknown'}
                  </span>
                </td>
                <td>
                  <span className={`confidence ${
                    caseItem.detection_result?.confidence > 0.8 ? 'high' : 
                    caseItem.detection_result?.confidence > 0.6 ? 'medium' : 'low'
                  }`}>
                    {((caseItem.detection_result?.confidence || 0) * 100).toFixed(1)}%
                  </span>
                </td>
                <td>{caseItem.metadata?.chatName || 'Unknown'}</td>
                <td>
                  {caseItem.reported ? (
                    <span className="status-badge reported">Reported</span>
                  ) : (
                    <span className="status-badge pending">Pending</span>
                  )}
                </td>
                <td>
                  <button 
                    className="action-btn-small"
                    onClick={() => viewCaseDetails(caseItem)}
                    style={{ marginRight: '5px' }}
                  >
                    View
                  </button>
                  <button 
                    className="action-btn-small"
                    onClick={() => exportEvidence(caseItem.case_id)}
                    style={{ marginRight: '5px', background: '#4CAF50' }}
                    title="Download complete evidence package (ZIP)"
                  >
                    📦 Export ZIP
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedCase && (
        <div className="modal-overlay" onClick={() => setSelectedCase(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Case Details</h2>
              <button className="modal-close" onClick={() => setSelectedCase(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="case-details">
                <div className="detail-section">
                  <h3>Detection Information</h3>
                  <p><strong>Case ID:</strong> {selectedCase.case_id}</p>
                  <p><strong>Confidence:</strong> {(selectedCase.detection_result?.confidence * 100).toFixed(1)}%</p>
                  <p><strong>Type:</strong> {selectedCase.detection_result?.type}</p>
                  <p><strong>Is Deepfake:</strong> {selectedCase.detection_result?.is_deepfake ? '🔴 Yes' : '✅ No'}</p>
                  <p><strong>Image Hash:</strong> <code>{selectedCase.image_hash}</code></p>
                </div>

                <div className="detail-section">
                  <h3>Source Information</h3>
                  <p><strong>Chat:</strong> {selectedCase.metadata?.chatName || 'Unknown'}</p>
                  <p><strong>Sender:</strong> {selectedCase.metadata?.sender || 'Unknown'}</p>
                  <p><strong>Timestamp:</strong> {new Date(selectedCase.timestamp).toLocaleString()}</p>
                  <p><strong>Message Link:</strong> <a href={selectedCase.metadata?.messageLink} target="_blank" rel="noopener noreferrer">View on Telegram</a></p>
                </div>

                <div className="detail-section">
                  <h3>Technical Analysis</h3>
                  <p><strong>CNN Score:</strong> {(selectedCase.detection_result?.details?.cnn_score * 100).toFixed(1)}%</p>
                  <p><strong>Artifact Score:</strong> {(selectedCase.detection_result?.details?.artifact_score * 100).toFixed(1)}%</p>
                  <p><strong>Face Consistency:</strong> {(selectedCase.detection_result?.details?.face_consistency_score * 100).toFixed(1)}%</p>
                  {selectedCase.detection_result?.artifacts && selectedCase.detection_result.artifacts.length > 0 && (
                    <p><strong>Artifacts Found:</strong> {selectedCase.detection_result.artifacts.join(', ')}</p>
                  )}
                </div>

                {selectedCase.detection_result?.ai_model && (
                  <div className="detail-section" style={{ background: '#f0f8ff', padding: '15px', borderRadius: '8px', border: '2px solid #4CAF50' }}>
                    <h3>🤖 AI Model Attribution</h3>
                    <p><strong>Generated By:</strong> <span style={{ color: '#2196F3', fontSize: '1.1em' }}>{selectedCase.detection_result.ai_model.model}</span></p>
                    <p><strong>Attribution Confidence:</strong> {(selectedCase.detection_result.ai_model.confidence * 100).toFixed(1)}%</p>
                    <p><strong>Estimated Version:</strong> {selectedCase.detection_result.ai_model.version}</p>
                    <p><strong>Detection Method:</strong> {selectedCase.detection_result.ai_model.method.replace('_', ' ')}</p>
                    
                    <div style={{ marginTop: '10px', padding: '10px', background: 'white', borderRadius: '4px' }}>
                      <strong>Model Information:</strong>
                      <p style={{ fontSize: '0.9em', marginTop: '5px', color: '#666' }}>
                        {selectedCase.detection_result.ai_model.model === 'Stable Diffusion' && 
                          '🎨 Open-source text-to-image diffusion model. Widely used for AI art generation. Can be fine-tuned for specific purposes.'}
                        {selectedCase.detection_result.ai_model.model === 'Midjourney' && 
                          '🖼️ Commercial AI art generator known for high-quality, artistic outputs. Subscription-based service.'}
                        {selectedCase.detection_result.ai_model.model === 'DALL-E' && 
                          '🤖 OpenAI\'s image generation model. DALL-E 3 includes watermarking for authenticity verification.'}
                        {selectedCase.detection_result.ai_model.model === 'StyleGAN/ProGAN' && 
                          '🔬 GAN-based generative model. Often used for face generation and manipulation.'}
                      </p>
                    </div>

                    {selectedCase.detection_result.ai_model.alternative_models && 
                     selectedCase.detection_result.ai_model.alternative_models.length > 0 && (
                      <div style={{ marginTop: '10px' }}>
                        <strong>Alternative Possibilities:</strong>
                        <ul style={{ fontSize: '0.9em', marginTop: '5px' }}>
                          {selectedCase.detection_result.ai_model.alternative_models.map((alt, idx) => (
                            <li key={idx}>
                              {alt.model}: {(alt.confidence * 100).toFixed(1)}% confidence
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {selectedCase.image_data && (
                  <div className="detail-section">
                    <h3>Source Image</h3>
                    <div className="image-preview">
                      <img 
                        src={`data:image/jpeg;base64,${selectedCase.image_data}`} 
                        alt="Detected" 
                        style={{ maxWidth: '100%', borderRadius: '8px' }}
                      />
                    </div>
                  </div>
                )}

                <div className="detail-section">
                  <h3>User Feedback</h3>
                  <p style={{ marginBottom: '10px', color: '#666' }}>
                    Was this detection accurate? Your feedback helps improve our AI model.
                  </p>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button 
                      className="action-btn-small"
                      onClick={() => submitFeedback(selectedCase.case_id, true)}
                      style={{ background: '#4CAF50', flex: 1 }}
                    >
                      ✅ Correct Detection
                    </button>
                    <button 
                      className="action-btn-small"
                      onClick={() => submitFeedback(selectedCase.case_id, false)}
                      style={{ background: '#f44336', flex: 1 }}
                    >
                      ❌ Incorrect Detection
                    </button>
                  </div>
                  {selectedCase.feedback && selectedCase.feedback.length > 0 && (
                    <div style={{ marginTop: '15px', padding: '10px', background: '#f5f5f5', borderRadius: '4px' }}>
                      <strong>Previous Feedback:</strong>
                      {selectedCase.feedback.map((fb, idx) => (
                        <div key={idx} style={{ marginTop: '5px', fontSize: '0.9em' }}>
                          • {fb.is_correct ? '✅ Correct' : '❌ Incorrect'} 
                          {fb.user_comment && ` - "${fb.user_comment}"`}
                          <br />
                          <small style={{ color: '#999' }}>
                            {new Date(fb.feedback_timestamp).toLocaleString()}
                          </small>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="detail-section">
                  <h3>Export Evidence</h3>
                  <button 
                    className="action-btn-small"
                    onClick={() => exportEvidence(selectedCase.case_id)}
                    style={{ background: '#4CAF50', width: '100%' }}
                  >
                    📦 Download Complete Evidence Package (ZIP)
                  </button>
                  <p style={{ marginTop: '10px', fontSize: '0.9em', color: '#666' }}>
                    Includes: Original image, metadata JSON, detection report, and PDF (if generated)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CaseList;
