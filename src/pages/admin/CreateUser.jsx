import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi } from '../../api/endpoints';

export const CreateUser = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'patient',
    phone: ''
  });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await adminApi.createUser(formData);
      navigate('/admin/users');
    } catch (err) {
      setError('Failed to create user. Please check data.');
    }
  };

  return (
    <div>
      <button onClick={() => navigate(-1)}>Back</button>
      <h2>Create New User</h2>

      <div style={{ maxWidth: '400px' }}>
        {error && <div className="error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div>
            <label>Name:</label>
            <input type="text" name="name" required minLength="3" value={formData.name} onChange={handleChange} />
          </div>

          <div>
            <label>Email:</label>
            <input type="email" name="email" required value={formData.email} onChange={handleChange} />
          </div>

          <div>
            <label>Password:</label>
            <input type="password" name="password" required minLength="6" value={formData.password} onChange={handleChange} />
          </div>

          <div>
            <label>Phone:</label>
            <input type="tel" name="phone" value={formData.phone} onChange={handleChange} />
          </div>

          <div>
            <label>Role:</label>
            <select name="role" required value={formData.role} onChange={handleChange}>
              <option value="patient">Patient</option>
              <option value="receptionist">Receptionist</option>
              <option value="doctor">Doctor</option>
            </select>
          </div>

          <button type="submit">Create User</button>
        </form>
      </div>
    </div>
  );
};
