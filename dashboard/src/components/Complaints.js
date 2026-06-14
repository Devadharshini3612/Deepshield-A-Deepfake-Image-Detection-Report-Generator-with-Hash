import React, { useState, useEffect } from 'react';
import './Complaints.css';

function Complaints() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCases, setSelectedCases] = useState([]);

  useEffect(() => {
    fetchUnreportedCases();
  }, []);

  const fetchUnreportedCases = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/cases');
      const data = await response.json();
      // Filter only deepfakes that haven't been reported
      const unreported = data.cases.filter(c => 
        c.detection_result?.is_deepfake && !c.reported
      );
      setCases(unreported);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching cases:', error);
      setLoading(false);
    }
  };

  const toggleCase = (caseId) => {
    setSelectedCases(prev => 
      prev.includes(caseId) 
        ? prev.filter(id => id !== caseId)
        : [...prev, caseId]
    );
  };

  const selectAll = () => {
    setSelectedCases(cases.map(c => c.case_id));
  };

  const fileComplaint = async (caseId) => {
    try {
      // Generate report
      await fetch(`http://localhost:8000/api/generate-report/${caseId}`, {
        method: 'POST'
      });
      
      // Download report
      const response = await fetch(`http://localhost:8000/api/download-report/${caseId}`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cybercrime_complaint_${caseId}.pdf`;
      a.click();
      
      // Refresh list
      fetchUnreportedCases();
      alert('Complaint report generated! Please submit to your local cybercrime authorities.');
    } catch (error) {
      console.error('Error filing complaint:', error);
      alert('Failed to generate complaint report');
    }
  };

  const fileBulkComplaints = async () => {
    for (const caseId of selectedCases) {
      await fileComplaint(caseId);
    }
    setSelectedCases([]);
  };

  if (loading) {
    return <div className="loading">Loading complaints...</div>;
  }

  return (
    <div className="complaints-container">
      <div className="complaints-header">
        <h1>🚨 Cybercrime Complaint Queue</h1>
        <p className="subtitle">
          {cases.length} deepfake cases ready for complaint filing
        </p>
      </div>

      <div className="complaint-actions">
        <button className="btn-primary" onClick={selectAll}>
          Select All ({cases.length})
        </button>
        <button 
          className="btn-primary" 
          onClick={fileBulkComplaints}
          disabled={selectedCases.length === 0}
        >
          Generate {selectedCases.length} Reports
        </button>
      </div>

      <div className="complaint-info-box">
        <h3>📋 How to File a Complaint</h3>
        <ol>
          <li>Select cases you want to report</li>
          <li>Click "Generate Reports" to download PDF evidence</li>
          <li>Visit your local cybercrime portal or police station</li>
          <li>Submit the PDF reports as evidence</li>
        </ol>
        <div className="portal-links">
          <strong>Cybercrime Portals:</strong>
          <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer">
            India Cybercrime Portal
          </a>
          <a href="https://www.ic3.gov" target="_blank" rel="noopener noreferrer">
            US IC3
          </a>
        </div>
      </div>

      <div className="complaints-list">
        {cases.map(caseItem => (
          <div 
            key={caseItem.case_id} 
            className={`complaint-card ${selectedCases.includes(caseItem.case_id) ? 'selected' : ''}`}
          >
            <div className="complaint-checkbox">
              <input 
                type="checkbox"
                checked={selectedCases.includes(caseItem.case_id)}
                onChange={() => toggleCase(caseItem.case_id)}
              />
            </div>
            
            <div className="complaint-details">
              <div className="complaint-header-row">
                <span className="case-id">Case #{caseItem.case_id.substring(0, 8)}</span>
                <span className={`confidence-badge ${
                  caseItem.detection_result?.confidence > 0.9 ? 'high' : 'medium'
                }`}>
                  {((caseItem.detection_result?.confidence || 0) * 100).toFixed(1)}% Confidence
                </span>
              </div>
              
              <div className="complaint-info-row">
                <div className="info-item">
                  <strong>Type:</strong> {caseItem.detection_result?.type || 'Unknown'}
                </div>
                <div className="info-item">
                  <strong>Source:</strong> {caseItem.metadata?.chatName || 'Unknown'}
                </div>
                <div className="info-item">
                  <strong>Date:</strong> {new Date(caseItem.timestamp).toLocaleDateString()}
                </div>
              </div>
              
              <div className="complaint-actions-row">
                <button 
                  className="btn-small"
                  onClick={() => fileComplaint(caseItem.case_id)}
                >
                  Generate Report
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {cases.length === 0 && (
        <div className="empty-state">
          <p>✅ No pending complaints. All deepfakes have been reported!</p>
        </div>
      )}
    </div>
  );
}

export default Complaints;
