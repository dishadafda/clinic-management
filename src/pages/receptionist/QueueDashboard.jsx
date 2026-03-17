import React, { useState, useEffect } from 'react';
import { receptionistApi } from '../../api/endpoints';

export const ReceptionistDashboard = () => {
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  const [selectedDate, setSelectedDate] = useState(today);

  const normalizeStatus = (status) => (typeof status === 'string' ? status.replaceAll('_', '-').toLowerCase() : '');

  const formatApiError = (err, fallbackMessage) => {
    const status = err?.response?.status;
    const data = err?.response?.data;
    const serverMsg =
      (typeof data === 'string' && data) ||
      data?.message ||
      data?.error ||
      (data ? JSON.stringify(data) : '');
    return serverMsg ? `${fallbackMessage} (${status || 'ERR'}) ${serverMsg}` : fallbackMessage;
  };

  const fetchQueue = async () => {
    try {
      setLoading(true);
      const res = await receptionistApi.getDailyQueue(selectedDate);
      const data = Array.isArray(res?.data) ? res.data : [];
      const sortedQueue = data.sort((a, b) => (a?.tokenNumber ?? 0) - (b?.tokenNumber ?? 0));
      setQueue(sortedQueue);
      setError('');
    } catch (err) {
      setQueue([]);
      setError(formatApiError(err, 'Failed to fetch the daily queue.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, [selectedDate]);

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await receptionistApi.updateQueueStatus(id, { status: newStatus });
      await fetchQueue();
    } catch (err) {
       setError(formatApiError(err, 'Failed to update status.'));
    }
  };

  if (loading) return <div>Loading queue...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
         <h2>Daily Queue Management</h2>
         <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
           <input
             type="date"
             value={selectedDate}
             onChange={(e) => setSelectedDate(e.target.value)}
           />
           <button onClick={fetchQueue}>Refresh</button>
         </div>
      </div>

      {error && <div className="error">{error}</div>}

      <table>
        <thead>
          <tr>
            <th>Token</th>
            <th>Patient Name</th>
            <th>Status</th>
            <th>Time Slot</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {queue.length === 0 ? (
            <tr>
              <td colSpan="5">No patients in the queue today.</td>
            </tr>
          ) : (
            queue.map((entry) => {
              const statusNormalized = normalizeStatus(entry.status);
              return (
                <tr key={entry.id}>
                  <td>{entry.tokenNumber}</td>
                  <td>
                    {entry.appointment?.patient?.name || `Patient #${entry.appointment?.patientId}`}
                    <br />
                    <small>{entry.appointment?.patient?.phone}</small>
                  </td>
                  <td>{entry.status}</td>
                  <td>{entry.appointment?.timeSlot}</td>
                  <td>
                    {statusNormalized === 'waiting' && (
                      <>
                        <button onClick={() => handleStatusUpdate(entry.id, 'in-progress')}>Start</button>
                        <button style={{ backgroundColor: 'red' }} onClick={() => handleStatusUpdate(entry.id, 'skipped')}>Skip</button>
                      </>
                    )}
                    {statusNormalized === 'in-progress' && (
                      <button style={{ backgroundColor: 'blue' }} onClick={() => handleStatusUpdate(entry.id, 'done')}>Done</button>
                    )}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};
