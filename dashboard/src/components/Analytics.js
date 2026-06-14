import React from 'react';
import './Analytics.css';

function Analytics({ statistics }) {
  if (!statistics) {
    return <div className="loading">Loading analytics...</div>;
  }

  return (
    <div className="analytics">
      <h2>Analytics & Trends</h2>
      
      <div className="analytics-grid">
        <div className="analytics-card">
          <h3>Detection Overview</h3>
          <div className="chart-placeholder">
            <div className="pie-chart">
              <div className="pie-segment deepfake" 
                   style={{
                     '--percentage': statistics.deepfake_cases / statistics.total_cases * 100
                   }}>
              </div>
            </div>
            <div className="chart-legend">
              <div className="legend-item">
                <span className="legend-color deepfake"></span>
                <span>Deepfakes: {statistics.deepfake_cases}</span>
              </div>
              <div className="legend-item">
                <span className="legend-color authentic"></span>
                <span>Authentic: {statistics.authentic_cases}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="analytics-card">
          <h3>Recent Activity</h3>
          <div className="activity-stats">
            <div className="activity-item">
              <span className="activity-label">Last 7 Days</span>
              <span className="activity-value">{statistics.recent_cases_7days}</span>
            </div>
            <div className="activity-item">
              <span className="activity-label">Total Cases</span>
              <span className="activity-value">{statistics.total_cases}</span>
            </div>
            <div className="activity-item">
              <span className="activity-label">Reports Filed</span>
              <span className="activity-value">{statistics.reported_cases}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="insights">
        <h3>Key Insights</h3>
        <ul>
          <li>Detection rate: {statistics.total_cases > 0 ? 
            ((statistics.deepfake_cases / statistics.total_cases) * 100).toFixed(1) : 0}%</li>
          <li>Most common type: {Object.keys(statistics.type_distribution || {}).length > 0 ?
            Object.entries(statistics.type_distribution).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A' : 'N/A'}</li>
          <li>Reporting rate: {statistics.deepfake_cases > 0 ?
            ((statistics.reported_cases / statistics.deepfake_cases) * 100).toFixed(1) : 0}%</li>
        </ul>
      </div>
    </div>
  );
}

export default Analytics;
