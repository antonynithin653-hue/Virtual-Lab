import axios from 'axios';

const api = axios.create({ 
  baseURL: '/api',
  headers: { 'ngrok-skip-browser-warning': 'true' }
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('vlab_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !err.config.url.includes('/auth/me')) {
      localStorage.removeItem('vlab_token');
      localStorage.removeItem('vlab_user');
      window.location.href = '/';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  sendOTP: (data) => api.post('/auth/send-otp', data),
  verifyOTP: (data) => api.post('/auth/verify-otp', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateTheme: (data) => api.post('/auth/theme', data),
};

export const labsAPI = {
  getAll: (params) => api.get('/labs', { params }),
  getById: (id) => api.get(`/labs/${id}`),
  runCode: (data) => api.post('/labs/run', data),
  aiChat: (data) => api.post('/ai/chat', data),
};

export const dashboardAPI = {
  get: () => api.get('/dashboard'),
  updateProgress: (data) => api.post('/dashboard/progress', data),
};

export const quizAPI = {
  getByLab: (labId) => api.get(`/quiz/${labId}`),
  submit: (labId, answers) => api.post(`/quiz/${labId}/submit`, { answers }),
};

export const certificateAPI = {
  getAll: () => api.get('/certificates'),
  issue: (data) => api.post('/certificates/issue', data),
};

export const sessionAPI = {
  create: (data) => api.post('/sessions', data),
  getAll: () => api.get('/sessions'),
  getResults: (id) => api.get(`/sessions/${id}/results`),
  delete: (id) => api.delete(`/sessions/${id}`),
  join: (token) => api.get(`/sessions/join/${token}`),
  submitLab: (data) => api.post('/sessions/submit-lab', data),
  submitQuiz: (data) => api.post('/sessions/submit-quiz', data),
  updateViolations: (data) => api.post('/sessions/violations', data),
  updateViolations: (data) => api.post('/sessions/violations', data),
};

export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  getAdminUsers: () => api.get('/users/admin/users'),
  getAdminStats: () => api.get('/users/admin/stats'),
  getStudentPerformance: () => api.get('/users/admin/performance'),
  getTeacherStudents: () => api.get('/users/teacher/students'),
};

export default api;
