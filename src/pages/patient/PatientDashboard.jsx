import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useParams } from 'react-router-dom';
import { patientApi } from '../../api/endpoints';
import { BookAppointment } from './BookAppointment';

const AppointmentDetails = () => {
    const { id } = useParams();
    const [appointment, setAppointment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const res = await patientApi.getAppointmentDetails(id);
                setAppointment(res.data);
            } catch (err) {
                setError('Failed to fetch details.');
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [id]);

    if (loading) return <div>Loading details...</div>;
    if (error) return <div className="error">{error}</div>;
    if (!appointment) return <div className="error">Appointment not found.</div>;

    const pq = appointment.queueEntry;
    const normalizedQueueStatus = typeof pq?.status === 'string' ? pq.status.replaceAll('_', '-').toLowerCase() : '';
    const normalizedAppointmentStatus = typeof appointment?.status === 'string' ? appointment.status.replaceAll('_', '-').toLowerCase() : '';
    const isDone = normalizedQueueStatus === 'done' || normalizedAppointmentStatus === 'done';

    return (
        <div>
            <h2>Appointment #{appointment.id}</h2>
            <p>Date: {new Date(appointment.appointmentDate).toLocaleDateString()} at {appointment.timeSlot}</p>
            <p>Queue Status: <strong>{pq?.status || appointment.status}</strong></p>
            {pq && <p>Token Number: <strong>#{pq.tokenNumber}</strong></p>}

            {isDone && (
                <div style={{ display: 'flex', gap: '20px', marginTop: '20px' }}>
                    <div style={{ flex: 1, border: '1px solid #ddd', padding: '15px' }}>
                        <h3>Prescription</h3>
                        {appointment.prescription ? (
                            <div>
                                <ul>
                                    {appointment.prescription.medicines.map((med, idx) => (
                                        <li key={idx}>
                                            {med.name} - {med.dosage} for {med.duration}
                                        </li>
                                    ))}
                                </ul>
                                <p>Notes: {appointment.prescription.notes}</p>
                            </div>
                        ) : (
                            <p>No prescription.</p>
                        )}
                    </div>

                    <div style={{ flex: 1, border: '1px solid #ddd', padding: '15px' }}>
                        <h3>Medical Report</h3>
                        {appointment.report ? (
                            <div>
                                <p><strong>Diagnosis:</strong> {appointment.report.diagnosis}</p>
                                <p><strong>Tests:</strong> {appointment.report.testRecommended}</p>
                                <p><strong>Remarks:</strong> {appointment.report.remarks}</p>
                            </div>
                        ) : (
                            <p>No report.</p>
                        )}
                    </div>
                </div>
            )}
            
            {!isDone && pq && (
                 <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#eef' }}>
                     Please wait for your token #{pq.tokenNumber} to be called.
                 </div>
            )}
        </div>
    );
};

const PatientDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  useEffect(() => {
    const run = async () => {
      try {
        const res = await patientApi.getMyAppointments();
        setAppointments(Array.isArray(res?.data) ? res.data : []);
        setError('');
      } catch (e) {
        setError('Failed to load appointments.');
        setAppointments([]);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

  if (loading) return <div>Loading appointments...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <h2>My Appointments</h2>
        <Link to="/patient/book"><button>Book New</button></Link>
      </div>
      {error && <div className="error">{error}</div>}

      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Time</th>
            <th>Status</th>
            <th>Token</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {appointments.length === 0 ? (
            <tr><td colSpan="5">No appointments found.</td></tr>
          ) : (
            appointments.map((apt) => (
              <tr key={apt.id}>
                <td>{new Date(apt.appointmentDate).toLocaleDateString()}</td>
                <td>{apt.timeSlot}</td>
                <td>{apt.queueEntry?.status || apt.status}</td>
                <td>{apt.queueEntry ? `#${apt.queueEntry.tokenNumber}` : '-'}</td>
                <td><Link to={`/patient/appointment/${apt.id}`}>View Details</Link></td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export const PatientApp = () => {
  return (
    <Routes>
      <Route index element={<PatientDashboard />} />
      <Route path="book" element={<BookAppointment />} />
      <Route path="appointment/:id" element={<AppointmentDetails />} />
    </Routes>
  );
};

export default PatientApp;
