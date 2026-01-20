import React, { useEffect, useState } from 'react';
import { apiFetch, getAuth } from '../api';

const DoctorDashboard = () => {
  const auth = getAuth();
  const [queue, setQueue] = useState({ currentPatient: null, nextPatient: null, waiting: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = async () => {
    setError('');
    setLoading(true);
    try {
      const data = await apiFetch('/api/doctor/me/queue');
      setQueue(data);
    } catch (err) {
      setError(err.message || 'Failed to load doctor queue');
    } finally {
      setLoading(false);
    }
  };

  const complete = async () => {
    setError('');
    setLoading(true);
    try {
      await apiFetch('/api/doctor/me/complete', { method: 'POST' });
      await refresh();
    } catch (err) {
      setError(err.message || 'Failed to complete consultation');
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 5000);
    return () => clearInterval(t);
  }, []);

  const emergencyWaiting = queue.waiting.filter(p => p.isEmergency).length;
  const normalWaiting = queue.waiting.length - emergencyWaiting;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1>Doctor Console</h1>
          <p className="muted">
            {auth?.user?.doctorName || auth?.user?.username} • {auth?.user?.department} Department
          </p>
        </div>
        <button className="btn refresh-btn" onClick={refresh} disabled={loading}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M3 21a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 16M21 21v-5h-5"/>
          </svg>
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="doctor-dashboard-grid">
        <div className="current-consultation-card">
          <div className="card">
            <div className="consultation-header">
              <div className="consultation-icon">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              </div>
              <div>
                <h2>Current Patient</h2>
                <p className="muted">Patient currently under consultation</p>
              </div>
            </div>

            {queue.currentPatient ? (
              <div className="current-patient-details">
                <div className="patient-header-info">
                  <span className="token-large">Token #{queue.currentPatient.token}</span>
                  {queue.currentPatient.isEmergency && (
                    <span className="badge emergency-badge-large">Emergency</span>
                  )}
                </div>
                <div className="patient-main-info">
                  <h3>{queue.currentPatient.name}</h3>
                  {queue.currentPatient.age && (
                    <span className="patient-age-badge">{queue.currentPatient.age} years</span>
                  )}
                </div>
                {queue.currentPatient.symptoms && (
                  <div className="symptoms-box">
                    <strong>Symptoms:</strong> {queue.currentPatient.symptoms}
                  </div>
                )}
                <div className="patient-meta-info">
                  <span className="meta-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                      <circle cx="12" cy="10" r="3"/>
                    </svg>
                    {queue.currentPatient.department}
                  </span>
                </div>
              </div>
            ) : (
              <div className="no-patient-state">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                </svg>
                <p>No patient assigned</p>
                <p className="muted">Waiting for next patient...</p>
              </div>
            )}

            <button
              className="btn success full-width complete-btn"
              onClick={complete}
              disabled={!queue.currentPatient || loading}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
              </svg>
              {loading ? 'Completing...' : 'Mark Consultation Completed'}
            </button>
          </div>
        </div>

        <div className="next-patient-card">
          <div className="card">
            <div className="next-header">
              <h3>
                <span className="section-icon">⏭️</span>
                Next Patient
              </h3>
            </div>
            {queue.nextPatient ? (
              <div className="next-patient-info">
                <div className="next-token">Token #{queue.nextPatient.token}</div>
                <div className="next-name">{queue.nextPatient.name}</div>
                {queue.nextPatient.isEmergency && (
                  <span className="badge emergency-badge">Emergency</span>
                )}
                {queue.nextPatient.age && (
                  <span className="next-age">{queue.nextPatient.age} years</span>
                )}
                {queue.nextPatient.symptoms && (
                  <div className="next-symptoms">{queue.nextPatient.symptoms}</div>
                )}
              </div>
            ) : (
              <div className="no-next-state">
                <p className="muted">No next patient in queue</p>
              </div>
            )}
          </div>
        </div>

        <div className="queue-stats-card">
          <div className="card">
            <h3>Queue Statistics</h3>
            <div className="doctor-stats">
              <div className="doctor-stat-item">
                <span className="stat-number">{queue.waiting.length}</span>
                <span className="stat-label">Total Waiting</span>
              </div>
              <div className="doctor-stat-item emergency">
                <span className="stat-number">{emergencyWaiting}</span>
                <span className="stat-label">Emergency</span>
              </div>
              <div className="doctor-stat-item normal">
                <span className="stat-number">{normalWaiting}</span>
                <span className="stat-label">Normal</span>
              </div>
            </div>
          </div>
        </div>

        <div className="waiting-list-card">
          <div className="card">
            <div className="section-header">
              <h3>
                <span className="section-icon waiting-icon">📋</span>
                Waiting List ({queue.waiting.length})
              </h3>
              <span className="queue-note">Emergency cases prioritized</span>
            </div>
            {queue.waiting.length === 0 ? (
              <div className="empty-state">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                  <polyline points="22 4 12 14.01 9 11.01"/>
                </svg>
                <p>No patients waiting</p>
                <p className="muted">All assigned patients have been consulted</p>
              </div>
            ) : (
              <ul className="queue-list enhanced">
                {queue.waiting.map((p) => (
                  <li key={p._id} className={p.isEmergency ? 'emergency-item' : ''}>
                    <div className="patient-info">
                      <span className="token-badge">#{p.token}</span>
                      <div className="patient-details">
                        <span className="patient-name">{p.name}</span>
                        {p.age && <span className="patient-age">{p.age} years</span>}
                      </div>
                    </div>
                    <div className="patient-meta">
                      {p.isEmergency && <span className="badge emergency-badge">Emergency</span>}
                      <span className="department-tag">{p.department}</span>
                      {p.symptoms && <span className="symptoms-tag">{p.symptoms}</span>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;

