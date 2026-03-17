import { apiClient } from './client';

export const authApi = {
  login: (credentials) => apiClient.post('/auth/login', credentials),
};

export const adminApi = {
  getClinic: () => apiClient.get('/admin/clinic'),
  getUsers: () => apiClient.get('/admin/users'),
  createUser: (userData) => apiClient.post('/admin/users', userData),
};

export const patientApi = {
  bookAppointment: (appointmentData) => apiClient.post('/appointments', appointmentData),
  getMyAppointments: () => apiClient.get('/appointments/my'),
  getAppointmentDetails: (id) => apiClient.get(`/appointments/${id}`),
  getMyPrescriptions: () => apiClient.get('/prescriptions/my'),
  getMyReports: () => apiClient.get('/reports/my'),
};

export const receptionistApi = {
  getDailyQueue: async (date) => {
    try {
      return await apiClient.get('/queue', { params: { date } });
    } catch (err) {
      // Some backends namespace receptionist routes.
      if (err?.response?.status === 404) {
        return await apiClient.get('/receptionist/queue', { params: { date } });
      }
      throw err;
    }
  },
  updateQueueStatus: async (id, statusData) => {
    try {
      return await apiClient.patch(`/queue/${id}`, statusData);
    } catch (err) {
      if (err?.response?.status === 404) {
        return await apiClient.patch(`/receptionist/queue/${id}`, statusData);
      }
      throw err;
    }
  },
};

export const doctorApi = {
  getTodayQueue: () => apiClient.get('/doctor/queue'),
  addPrescription: (appointmentId, prescriptionData) => apiClient.post(`/prescriptions/${appointmentId}`, prescriptionData),
  addReport: (appointmentId, reportData) => apiClient.post(`/reports/${appointmentId}`, reportData),
};
