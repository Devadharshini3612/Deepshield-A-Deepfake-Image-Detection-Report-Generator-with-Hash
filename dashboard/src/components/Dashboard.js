import React from 'react';
import './Dashboard.css';

function Dashboard({ statistics }) {
  if (!statistics) {
    return <div className="loading">Loading statistics...</div>;
  }

  const detectionRate = statistics.total_cases > 0 
    ? ((statistics.deepfake_cases / statistics.total_cases) * 100).toFixed(1)
    : 0;

  return (
    <div className="dashboard">
      <div className="stats-grid">
        <div className="stat-card total">
          <div className="stat-icon">📊</div>
          <div className="stat-content">
            <h3>Total Cases</h3>
            <p className="stat-number">{statistics.total_cases}</p>
          </div>
        </div>

        <div className="stat-card deepfake">
          <div className="stat-icon">⚠️</div>
          <div className="stat-content">
            <h3>Deepfakes Detected</h3>
            <p className="stat-number">{statistics.deepfake_cases}</p>
            <span className="stat-badge">{detectionRate}% detection rate</span>
          </div>
        </div>

        <div className="stat-card reported">
          <div className="stat-icon">📝</div>
          <div className="stat-content">
            <h3>Reports Filed</h3>
            <p className="stat-number">{statistics.reported_cases}</p>
          </div>
        </div>

        <div className="stat-card recent">
          <div className="stat-icon">🕐</div>
          <div className="stat-content">
            <h3>Last 7 Days</h3>
            <p className="stat-number">{statistics.recent_cases_7days}</p>
          </div>
        </div>
      </div>

      <div className="detection-types">
        <h2>Detection Types Distribution</h2>
        <div className="types-list">
          {Object.entries(statistics.type_distribution || {}).map(([type, count]) => (
            <div key={type} className="type-item">
              <span className="type-name">{type.replace('_', ' ')}</span>
              <div className="type-bar">
                <div 
                  className="type-bar-fill" 
                  style={{ width: `${(count / statistics.deepfake_cases) * 100}%` }}
                />
              </div>
              <span className="type-count">{count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="quick-actions">
        <h2>File Cybercrime Complaints</h2>
        <div className="complaint-info">
          <p>🚨 {statistics.deepfake_cases - statistics.reported_cases} deepfakes pending complaint</p>
          <button 
            className="action-btn primary"
            onClick={() => window.location.href = '/complaints'}
          >
            View Complaint Queue
          </button>
          <button className="action-btn">Auto-Generate All Reports</button>
        </div>
      </div>

      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <button className="action-btn">Export All Reports</button>
        <button className="action-btn">Generate Summary</button>
        <button className="action-btn">View Trends</button>
      </div>
    </div>
  );
}

export default Dashboard;
