import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import CaseList from './components/CaseList';
import Analytics from './components/Analytics';
import Complaints from './components/Complaints';
import './App.css';
import './components/Dashboard.css';
import './components/CaseList.css';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [statistics, setStatistics] = useState(null);

  useEffect(() => {
    fetchStatistics();
    // Refresh every 30 seconds
    const interval = setInterval(fetchStatistics, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchStatistics = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/statistics');
      const data = await response.json();
      setStatistics(data);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>🛡️ Deepfake Guardian</h1>
        <p>Cybercrime Monitoring Dashboard</p>
      </header>

      <nav className="app-nav">
        <button 
          className={activeTab === 'dashboard' ? 'active' : ''}
          onClick={() => setActiveTab('dashboard')}
        >
          Dashboard
        </button>
        <button 
          className={activeTab === 'cases' ? 'active' : ''}
          onClick={() => setActiveTab('cases')}
        >
          Cases
        </button>
        <button 
          className={activeTab === 'complaints' ? 'active' : ''}
          onClick={() => setActiveTab('complaints')}
        >
          🚨 File Complaints
        </button>
        <button 
          className={activeTab === 'analytics' ? 'active' : ''}
          onClick={() => setActiveTab('analytics')}
        >
          Analytics
        </button>
      </nav>

      <main className="app-content">
        {activeTab === 'dashboard' && <Dashboard statistics={statistics} />}
        {activeTab === 'cases' && <CaseList />}
        {activeTab === 'complaints' && <Complaints />}
        {activeTab === 'analytics' && <Analytics statistics={statistics} />}
      </main>
    </div>
  );
}

export default App;
