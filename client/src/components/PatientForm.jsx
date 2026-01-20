import React, { useState } from 'react';
import { apiFetch } from '../api';

const initialForm = {
  name: '',
  age: '',
  isEmergency: false,
  department: 'General',
  doctorUsername: '',
  symptoms: '',
};

const PatientForm = ({ onRegistered, doctors = [] }) => {
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastToken, setLastToken] = useState(null);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = await apiFetch('/api/patients', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          age: form.age ? Number(form.age) : null,
        }),
      });

      setLastToken(data.patient.token);
      setForm(initialForm);
      onRegistered();
    } catch (err) {
      setError(err.message || 'Network error while registering patient');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h2>Register Patient</h2>
      <form onSubmit={handleSubmit} className="patient-form">
        <div className="form-group">
          <label>Patient Name *</label>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Age</label>
            <input
              type="number"
              name="age"
              value={form.age}
              onChange={handleChange}
              min="0"
            />
          </div>

          <div className="form-group">
            <label>Department</label>
            <select
              name="department"
              value={form.department}
              onChange={handleChange}
            >
              <option value="General">General</option>
              <option value="Pediatrics">Pediatrics</option>
              <option value="Cardiology">Cardiology</option>
              <option value="Orthopedics">Orthopedics</option>
              <option value="Emergency">Emergency</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label>Assign Doctor *</label>
          <select
            name="doctorUsername"
            value={form.doctorUsername}
            onChange={handleChange}
            required
          >
            <option value="">-- Select doctor --</option>
            {doctors.map((d) => (
              <option key={d.username} value={d.username}>
                {d.doctorName} ({d.department})
              </option>
            ))}
          </select>
        </div>

        <div className="form-group checkbox-group">
          <label>
            <input
              type="checkbox"
              name="isEmergency"
              checked={form.isEmergency}
              onChange={handleChange}
            />
            Emergency case
          </label>
        </div>

        <div className="form-group">
          <label>Symptoms / Notes</label>
          <textarea
            name="symptoms"
            value={form.symptoms}
            onChange={handleChange}
            rows={3}
          />
        </div>

        {error && <div className="error-text">{error}</div>}

        {lastToken && (
          <div className="success-text">
            Token generated: <strong>{lastToken}</strong>
          </div>
        )}

        <button type="submit" className="btn primary" disabled={loading}>
          {loading ? 'Registering...' : 'Register Patient'}
        </button>
      </form>
    </div>
  );
};

export default PatientForm;

