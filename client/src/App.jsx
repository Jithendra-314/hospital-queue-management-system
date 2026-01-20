import React, { useEffect, useState } from 'react';
import PatientForm from './components/PatientForm';
import QueueDashboard from './components/QueueDashboard';
import LoginPage from './components/LoginPage';
import { apiFetch, clearAuth, getAuth, setAuth } from './api';
import DoctorDashboard from './components/DoctorDashboard';
import ReceptionistDashboard from './components/ReceptionistDashboard';

const App = () => {
  const [queueData, setQueueData] = useState({
    currentPatient: null,
    nextPatient: null,
    emergencyQueue: [],
    normalQueue: [],
    queueStats: {
      totalQueue: 0,
      emergencyCount: 0,
      normalCount: 0,
      totalPatientsRegistered: 0,
      averageWaitingCount: 0,
    },
  });
  const [doctors, setDoctors] = useState([]);
  const [auth, setAuthState] = useState(getAuth());

  const fetchDoctors = async () => {
    try {
      const data = await apiFetch('/api/doctors');
      setDoctors(data.doctors || []);
    } catch (err) {
      console.error('Failed to fetch doctors', err);
    }
  };

  // Legacy queue fetch kept for older endpoints (not used in role-based portal)
  const fetchFullQueue = async () => {
    try {
      const res = await fetch('/api/queue/all');
      const data = await res.json();

      const currentRes = await fetch('/api/queue/current-next');
      const currentData = await currentRes.json();

      setQueueData({
        currentPatient: currentData.currentPatient,
        nextPatient: currentData.nextPatient,
        emergencyQueue: data.emergencyQueue,
        normalQueue: data.normalQueue,
        queueStats: data.queueStats,
      });
    } catch (err) {
      console.error('Failed to fetch queue', err);
    }
  };

  useEffect(() => {
    if (auth?.user?.role === 'receptionist') {
      fetchDoctors();
    }
  }, [auth?.user?.role]);

  const handlePatientRegistered = () => {
    fetchFullQueue();
  };

  const handleConsultationCompleted = async () => {
    try {
      await fetch('/api/queue/complete', {
        method: 'POST',
      });
      fetchFullQueue();
    } catch (err) {
      console.error('Failed to complete consultation', err);
    }
  };

  if (!auth) {
    return (
      <LoginPage
        onLogin={(data) => {
          setAuth(data);
          setAuthState(data);
        }}
      />
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-brand">
          <div className="header-logo">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="currentColor"/>
              <path d="M2 17L12 22L22 17V12L12 17L2 12V17Z" fill="currentColor"/>
            </svg>
          </div>
          <div>
            <h1>Hospital Queue</h1>
            <p>{auth.user.role === 'receptionist' ? 'Reception Desk Portal' : 'Doctor Portal'}</p>
          </div>
        </div>
        <div className="user-info">
          <div className="user-details">
            {auth.user.role === 'doctor' && auth.user.doctorName && (
              <span className="user-name">{auth.user.doctorName}</span>
            )}
            <span className="user-role">{auth.user.role === 'receptionist' ? 'Receptionist' : 'Doctor'}</span>
          </div>
          <button
            className="btn logout-btn"
            onClick={() => {
              clearAuth();
              setAuthState(null);
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Logout
          </button>
        </div>
      </header>

      <main className="app-main">
        {auth.user.role === 'receptionist' ? (
          <ReceptionistDashboard doctors={doctors} />
        ) : (
          <DoctorDashboard />
        )}
      </main>
    </div>
  );
};

export default App;

