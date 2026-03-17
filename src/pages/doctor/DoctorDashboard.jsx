import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import { doctorApi } from '../../api/endpoints';

const DoctorHome = () => {
    const [queue, setQueue] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const run = async () => {
          try {
            const res = await doctorApi.getTodayQueue();
            const data = Array.isArray(res?.data) ? res.data : [];
            setQueue(data.sort((a, b) => (a?.tokenNumber ?? 0) - (b?.tokenNumber ?? 0)));
            setError('');
          } catch (e) {
            setError('Failed to fetch today queue.');
            setQueue([]);
          } finally {
            setLoading(false);
          }
        };
        run();
    }, []);

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <h2>Today's Consultations</h2>
            {error && <div className="error">{error}</div>}

            <table style={{ marginTop: '20px' }}>
                <thead>
                    <tr>
                        <th>Token</th>
                        <th>Patient Name</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {queue.length === 0 ? (
                        <tr><td colSpan="4">No patients today</td></tr>
                    ) : (
                        queue.map((item) => (
                            <tr key={item.id}>
                                <td>{item.tokenNumber}</td>
                                <td>{item.patientName} (Apt #{item.appointmentId})</td>
                                <td>{item.status}</td>
                                <td>
                                    <Link to={`consult/${item.appointmentId}/prescription`}><button>Prescription</button></Link>
                                    <Link to={`consult/${item.appointmentId}/report`}><button>Report</button></Link>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
};

const AddPrescription = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [medicines, setMedicines] = useState([{ name: '', dosage: '', duration: '' }]);
    const [notes, setNotes] = useState('');
    const [error, setError] = useState('');

    const addMedicine = () => {
        setMedicines([...medicines, { name: '', dosage: '', duration: '' }]);
    };
    
    const updateMedicine = (index, field, value) => {
        const updated = [...medicines];
        updated[index][field] = value;
        setMedicines(updated);
    };

    const removeMedicine = (index) => {
        if (medicines.length > 1) {
             setMedicines(medicines.filter((_, i) => i !== index));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await doctorApi.addPrescription(id, { medicines, notes });
            alert("Saved");
            navigate('/doctor');
        } catch (err) {
            setError('Failed to add prescription.');
        }
    };

    return (
        <div>
            <button onClick={() => navigate(-1)}>Back</button>
            <h2>Write Prescription (Apt #{id})</h2>
            {error && <div className="error">{error}</div>}

            <form onSubmit={handleSubmit}>
                <button type="button" onClick={addMedicine}>+ Add Medicine</button>
                <div style={{ marginTop: '10px' }}>
                    {medicines.map((med, index) => (
                        <div key={index} style={{ border: '1px solid #ccc', padding: '10px', marginBottom: '10px' }}>
                            <label>Name:</label>
                            <input required type="text" value={med.name} onChange={(e) => updateMedicine(index, 'name', e.target.value)} />
                            
                            <label>Dosage:</label>
                            <input required type="text" value={med.dosage} onChange={(e) => updateMedicine(index, 'dosage', e.target.value)} />
                            
                            <label>Duration:</label>
                            <input required type="text" value={med.duration} onChange={(e) => updateMedicine(index, 'duration', e.target.value)} />

                            {medicines.length > 1 && <button type="button" onClick={() => removeMedicine(index)}>Remove</button>}
                        </div>
                    ))}
                </div>

                <label>Notes:</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} />

                <button type="submit">Save Prescription</button>
            </form>
        </div>
    );
};

const AddReport = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ diagnosis: '', testRecommended: '', remarks: '' });
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await doctorApi.addReport(id, formData);
            alert("Saved");
            navigate('/doctor');
        } catch (err) {
            setError('Failed to add report.');
        }
    };

    return (
        <div>
            <button onClick={() => navigate(-1)}>Back</button>
            <h2>Medical Report (Apt #{id})</h2>
            {error && <div className="error">{error}</div>}

            <form onSubmit={handleSubmit} style={{ maxWidth: '400px' }}>
                <label>Diagnosis:</label>
                <input required type="text" value={formData.diagnosis} onChange={(e) => setFormData({...formData, diagnosis: e.target.value})} />
                
                <label>Tests Recommended:</label>
                <input type="text" value={formData.testRecommended} onChange={(e) => setFormData({...formData, testRecommended: e.target.value})} />

                <label>Remarks:</label>
                <textarea value={formData.remarks} onChange={(e) => setFormData({...formData, remarks: e.target.value})} />

                <button type="submit">Save Report</button>
            </form>
        </div>
    );
};

export const DoctorApp = () => {
    return (
        <Routes>
            <Route index element={<DoctorHome />} />
            <Route path="consult/:id/prescription" element={<AddPrescription />} />
            <Route path="consult/:id/report" element={<AddReport />} />
        </Routes>
    );
};

export default DoctorApp;
