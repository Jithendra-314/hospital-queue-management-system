import React from 'react';

const QueueDashboard = ({ queueData, onConsultationCompleted }) => {
  const {
    currentPatient,
    nextPatient,
    emergencyQueue,
    normalQueue,
    queueStats,
  } = queueData;

  return (
    <div className="card">
      <h2>Queue Dashboard</h2>

      <div className="current-next-section">
        <div className="current-box">
          <h3>Now Consulting</h3>
          <p className="patient-large">
            {currentPatient ? (
              <>
                <span className="token">Token #{currentPatient.token}</span>
                <span>{currentPatient.name}</span>
                <span className="badge">
                  {currentPatient.isEmergency ? 'Emergency' : 'Normal'}
                </span>
                {currentPatient.doctorName && (
                  <span className="small-text">
                    Doctor: {currentPatient.doctorName} (
                    {currentPatient.doctorDepartment})
                  </span>
                )}
              </>
            ) : (
              'No patient'
            )}
          </p>
        </div>

        <div className="next-box">
          <h3>Next Patient</h3>
          <p className="patient-large">
            {nextPatient ? (
              <>
                <span className="token">Token #{nextPatient.token}</span>
                <span>{nextPatient.name}</span>
                <span className="badge secondary">
                  {nextPatient.isEmergency ? 'Emergency' : 'Normal'}
                </span>
                {nextPatient.doctorName && (
                  <span className="small-text">
                    Doctor: {nextPatient.doctorName} (
                    {nextPatient.doctorDepartment})
                  </span>
                )}
              </>
            ) : (
              'No patient in queue'
            )}
          </p>
        </div>
      </div>

      <button
        className="btn success full-width"
        onClick={onConsultationCompleted}
        disabled={!currentPatient}
      >
        Mark Consultation Completed
      </button>

      <div className="stats-section">
        <h3>Queue Statistics</h3>
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-label">Waiting in Queue</span>
            <span className="stat-value">{queueStats.totalQueue}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Emergency Patients</span>
            <span className="stat-value">{queueStats.emergencyCount}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Normal Patients</span>
            <span className="stat-value">{queueStats.normalCount}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Total Registered</span>
            <span className="stat-value">
              {queueStats.totalPatientsRegistered}
            </span>
          </div>
          <div className="stat-card wide">
            <span className="stat-label">Average Waiting Count</span>
            <span className="stat-value">
              {queueStats.averageWaitingCount}
            </span>
            <span className="stat-note">
              Avg. number of people ahead when patients joined
            </span>
          </div>
        </div>
      </div>

      <div className="queue-lists">
        <div>
          <h3>Emergency Queue</h3>
          {emergencyQueue.length === 0 ? (
            <p className="muted">No emergency patients waiting</p>
          ) : (
            <ul className="queue-list emergency">
              {emergencyQueue.map((p) => (
                <li key={p.token}>
                  <span className="token">#{p.token}</span>
                  <span>{p.name}</span>
                  <span className="small-text">
                    {p.department}
                    {p.doctorName ? ` • Dr: ${p.doctorName}` : ''}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h3>Normal Queue</h3>
          {normalQueue.length === 0 ? (
            <p className="muted">No normal patients waiting</p>
          ) : (
            <ul className="queue-list">
              {normalQueue.map((p) => (
                <li key={p.token}>
                  <span className="token">#{p.token}</span>
                  <span>{p.name}</span>
                  <span className="small-text">
                    {p.department}
                    {p.doctorName ? ` • Dr: ${p.doctorName}` : ''}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default QueueDashboard;

