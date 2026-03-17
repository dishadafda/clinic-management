import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { adminApi } from '../../api/endpoints';
import { CreateUser } from './CreateUser';

const DashboardHome = () => {
  const [clinic, setClinic] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const [clinicRes, usersRes] = await Promise.all([
          adminApi.getClinic(),
          adminApi.getUsers()
        ]);
        setClinic(clinicRes?.data ?? null);
        setUsers(Array.isArray(usersRes?.data) ? usersRes.data : []);
      } catch (err) {
        setError('Failed to load clinic data.');
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  if (loading) return <div>Loading dashboard...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>{clinic?.name} ({clinic?.code})</h2>
        <Link to="/admin/users/new"><button>Add New User</button></Link>
      </div>

      <hr />

      <h3>Recent Users</h3>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const UserList = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    useEffect(() => {
        const run = async () => {
          try {
            const res = await adminApi.getUsers();
            setUsers(Array.isArray(res?.data) ? res.data : []);
            setError('');
          } catch (e) {
            setError('Failed to load users.');
            setUsers([]);
          } finally {
            setLoading(false);
          }
        };
        run();
    }, []);

    if(loading) return <div>Loading users...</div>;

    return (
        <div>
          <h2>All Users</h2>
          <Link to="/admin/users/new"><button>Add User</button></Link>
          {error && <div className="error">{error}</div>}
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
      </div>
    );
};

export const AdminApp = () => {
  return (
    <Routes>
      <Route index element={<DashboardHome />} />
      <Route path="users" element={<UserList />} />
      <Route path="users/new" element={<CreateUser />} />
    </Routes>
  );
};

export default AdminApp;
