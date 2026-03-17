import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { patientApi } from '../../api/endpoints';

export const BookAppointment = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    appointmentDate: '',
    // Backend expects "HH:mm-HH:mm" (24h) like "10:00-10:15"
    timeSlot: '09:00-09:15'
  });
  const [error, setError] = useState('');

  const timeSlots = [
    { label: '09:00 AM - 09:15 AM', value: '09:00-09:15' },
    { label: '09:15 AM - 09:30 AM', value: '09:15-09:30' },
    { label: '09:30 AM - 09:45 AM', value: '09:30-09:45' },
    { label: '09:45 AM - 10:00 AM', value: '09:45-10:00' },

    { label: '10:00 AM - 10:15 AM', value: '10:00-10:15' },
    { label: '10:15 AM - 10:30 AM', value: '10:15-10:30' },
    { label: '10:30 AM - 10:45 AM', value: '10:30-10:45' },
    { label: '10:45 AM - 11:00 AM', value: '10:45-11:00' },

    { label: '11:00 AM - 11:15 AM', value: '11:00-11:15' },
    { label: '11:15 AM - 11:30 AM', value: '11:15-11:30' },
    { label: '11:30 AM - 11:45 AM', value: '11:30-11:45' },
    { label: '11:45 AM - 12:00 PM', value: '11:45-12:00' },

    { label: '02:00 PM - 02:15 PM', value: '14:00-14:15' },
    { label: '02:15 PM - 02:30 PM', value: '14:15-14:30' },
    { label: '02:30 PM - 02:45 PM', value: '14:30-14:45' },
    { label: '02:45 PM - 03:00 PM', value: '14:45-15:00' },

    { label: '03:00 PM - 03:15 PM', value: '15:00-15:15' },
    { label: '03:15 PM - 03:30 PM', value: '15:15-15:30' },
    { label: '03:30 PM - 03:45 PM', value: '15:30-15:45' },
    { label: '03:45 PM - 04:00 PM', value: '15:45-16:00' },

    { label: '04:00 PM - 04:15 PM', value: '16:00-16:15' },
    { label: '04:15 PM - 04:30 PM', value: '16:15-16:30' },
    { label: '04:30 PM - 04:45 PM', value: '16:30-16:45' },
    { label: '04:45 PM - 05:00 PM', value: '16:45-17:00' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await patientApi.bookAppointment(formData);
      setError('');
      navigate('/patient');
    } catch (err) {
      const status = err?.response?.status;
      const data = err?.response?.data;
      const serverMsg =
        (typeof data === 'string' && data) ||
        data?.message ||
        data?.error ||
        (data ? JSON.stringify(data) : '');
      setError(serverMsg ? `Failed to book appointment. (${status || 'ERR'}) ${serverMsg}` : 'Failed to book appointment.');
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div>
      <button onClick={() => navigate(-1)}>Back</button>
      <h2>Book Appointment</h2>

      <div style={{ maxWidth: '400px' }}>
        {error && <div className="error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div>
            <label>Select Date:</label>
            <input
              type="date"
              name="appointmentDate"
              required
              min={today}
              value={formData.appointmentDate}
              onChange={(e) => setFormData({ ...formData, appointmentDate: e.target.value })}
            />
          </div>

          <div>
            <label>Select Time Slot:</label>
            <select
               value={formData.timeSlot}
               onChange={(e) => setFormData({ ...formData, timeSlot: e.target.value })}
            >
              {timeSlots.map((slot) => (
                <option key={slot.value} value={slot.value}>{slot.label}</option>
              ))}
            </select>
          </div>

          <button type="submit" disabled={!formData.appointmentDate}>Confirm Booking</button>
        </form>
      </div>
    </div>
  );
};
