import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

/**
 * Configure Axios Client Instance
 */
const client = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000,
});

/**
 * Response Interceptor:
 * - Automatically unpacks response payload (response.data)
 * - Standardizes error handling and retains HTTP status code (e.g. 409 Conflict)
 */
client.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    // If request failed with server response (4xx, 5xx)
    if (error.response) {
      const data = error.response.data || {};
      const status = error.response.status;
      const message =
        data.message ||
        (Array.isArray(data.errors) ? data.errors.join('. ') : null) ||
        `Request failed with status ${status}`;

      const customError = new Error(message);
      customError.status = status;
      customError.code = data.code;
      customError.conflict = data.conflict || status === 409;
      customError.conflictingAppointment = data.conflictingAppointment;
      customError.errors = data.errors;
      customError.response = error.response;
      return Promise.reject(customError);
    }

    // Network timeout or unreachable host
    if (error.request) {
      const networkError = new Error(
        'Unable to reach server. Please check your network connection or server status.'
      );
      networkError.status = 503;
      return Promise.reject(networkError);
    }

    return Promise.reject(error);
  }
);

/**
 * API Service Methods
 */
export const api = {
  // Health
  getHealth: () => client.get('/health'),
  checkHealth: () => client.get('/health'),

  // Dashboard Stats
  getDashboardStats: () => client.get('/dashboard/stats'),

  // Services Catalog
  getServices: (activeOnly = false) =>
    client.get('/services', {
      params: activeOnly ? { activeOnly: true } : {},
    }),
  getService: (id) => client.get(`/services/${id}`),
  getServiceById: (id) => client.get(`/services/${id}`),
  createService: (data) => client.post('/services', data),
  updateService: (id, data) => client.put(`/services/${id}`, data),
  deleteService: (id) => client.delete(`/services/${id}`),

  // Clients Directory
  getClients: (search = '') =>
    client.get('/clients', {
      params: search ? { search } : {},
    }),
  getClient: (id) => client.get(`/clients/${id}`),
  getClientById: (id) => client.get(`/clients/${id}`),
  getClientAppointments: (id) => client.get(`/clients/${id}/appointments`),
  createClient: (data) => client.post('/clients', data),
  updateClient: (id, data) => client.put(`/clients/${id}`, data),
  deleteClient: (id) => client.delete(`/clients/${id}`),

  // Appointments
  getAppointments: (filters = {}) => {
    const params = {};
    if (filters.date) params.date = filters.date;
    if (filters.status) params.status = filters.status;
    if (filters.staffName) params.staffName = filters.staffName;
    if (filters.clientId) params.clientId = filters.clientId;
    return client.get('/appointments', { params });
  },
  getAppointment: (id) => client.get(`/appointments/${id}`),
  getAppointmentById: (id) => client.get(`/appointments/${id}`),
  createAppointment: (data) => client.post('/appointments', data),
  updateAppointment: (id, data) => client.put(`/appointments/${id}`, data),
  updateAppointmentStatus: (id, status) =>
    client.patch(`/appointments/${id}/status`, { status }),
  deleteAppointment: (id) => client.delete(`/appointments/${id}`),
};

export default api;
