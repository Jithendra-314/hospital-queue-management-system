import React, { useEffect, useMemo, useState } from 'react';
import PatientForm from './PatientForm';
import { apiFetch } from '../api';

const ReceptionistDashboard = ({ doctors }) => {
  const [waiting, setWaiting] = useState([]);
  const [completed, setCompleted] = useState([]);
  const [stats, setStats] = useState({ totalWaiting: 0, totalCompleted: 0, averageWaitingCount: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const doctorMap = useMemo(() => {
    const m = new Map();
    doctors.forEach((d) => m.set(d.username, d));
    return m;
  }, [doctors]);

  const refresh = async () => {
    setError('');
    setLoading(true);
    try {
      const [w, c, s] = await Promise.all([
        apiFetch('/api/receptionist/patients?status=WAITING'),
        apiFetch('/api/receptionist/patients?status=COMPLETED'),
        apiFetch('/api/receptionist/stats'),
      ]);
      setWaiting(w.patients || []);
      setCompleted(c.patients || []);
      setStats(s);
    } catch (err) {
      setError(err.message || 'Failed to load receptionist dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
    const t = setInterval(refresh, 5000);
    return () => clearInterval(t);
  }, []);

  const emergencyCount = waiting.filter(p => p.isEmergency).length;
  const normalCount = waiting.length - emergencyCount;

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <h1>Reception Desk</h1>
          <p className="muted">Patient registration and queue management</p>
        </div>
        <button className="btn refresh-btn" onClick={refresh} disabled={loading}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M3 21a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 16M21 21v-5h-5"/>
          </svg>
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="portal-grid">
        <section className="portal-left">
          <div className="card">
            <div className="card-icon-header">
              <div className="icon-circle primary">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              </div>
              <h2>Register New Patient</h2>
            </div>
            <PatientForm
              onRegistered={refresh}
              doctors={doctors}
              mode="receptionist"
            />
          </div>
        </section>

        <section className="portal-right">
          <div className="stats-overview">
            <div className="stat-card highlight">
              <div className="stat-icon emergency">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                  <line x1="12" y1="9" x2="12" y2="13"/>
                  <line x1="12" y1="17" x2="12.01" y2="17"/>
                </svg>
              </div>
              <div>
                <span className="stat-label">Emergency Cases</span>
                <span className="stat-value">{emergencyCount}</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon normal">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <circle cx="12" cy="12" r="10"/>
                  <path d="M12 6v6l4 2"/>
                </svg>
              </div>
              <div>
                <span className="stat-label">Normal Cases</span>
                <span className="stat-value">{normalCount}</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon waiting">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                </svg>
              </div>
              <div>
                <span className="stat-label">Total Waiting</span>
                <span className="stat-value">{stats.totalWaiting}</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon completed">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                  <polyline points="22 4 12 14.01 9 11.01"/>
                </svg>
              </div>
              <div>
                <span className="stat-label">Completed Today</span>
                <span className="stat-value">{stats.totalCompleted}</span>
              </div>
            </div>
            <div className="stat-card wide">
              <div className="stat-icon avg">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <line x1="12" y1="20" x2="12" y2="10"/>
                  <line x1="18" y1="20" x2="18" y2="4"/>
                  <line x1="6" y1="20" x2="6" y2="16"/>
                </svg>
              </div>
              <div>
                <span className="stat-label">Average Wait Time</span>
                <span className="stat-value">{stats.averageWaitingCount}</span>
                <span className="stat-note">Average patients ahead when registered</span>
              </div>
            </div>
          </div>

          <div className="queue-sections">
            <div className="card">
              <div className="section-header">
                <h3>
                  <span className="section-icon waiting-icon">⏳</span>
                  Waiting Patients ({waiting.length})
                </h3>
              </div>
              {waiting.length === 0 ? (
                <div className="empty-state">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                    <circle cx="9" cy="7" r="4"/>
                  </svg>
                  <p>No patients waiting</p>
                </div>
              ) : (
                <ul className="queue-list enhanced">
                  {waiting.map((p) => (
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
                        <span className="doctor-name">{doctorMap.get(p.assignedDoctorUsername)?.doctorName || p.assignedDoctorName}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card">
              <div className="section-header">
                <h3>
                  <span className="section-icon completed-icon">✓</span>
                  Completed Consultations ({completed.length})
                </h3>
              </div>
              {completed.length === 0 ? (
                <div className="empty-state">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                    <polyline points="22 4 12 14.01 9 11.01"/>
                  </svg>
                  <p>No completed consultations yet</p>
                </div>
              ) : (
                <ul className="queue-list enhanced">
                  {completed.slice(0, 30).map((p) => (
                    <li key={p._id} className="completed-item">
                      <div className="patient-info">
                        <span className="token-badge completed">#{p.token}</span>
                        <div className="patient-details">
                          <span className="patient-name">{p.name}</span>
                          {p.age && <span className="patient-age">{p.age} years</span>}
                        </div>
                      </div>
                      <div className="patient-meta">
                        <span className="completed-tag">Completed</span>
                        <span className="doctor-name">{p.assignedDoctorName}</span>
                        {p.completedAt && (
                          <span className="time-stamp">
                            {new Date(p.completedAt).toLocaleTimeString()}
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ReceptionistDashboard;

