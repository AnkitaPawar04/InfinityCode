import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle token refresh on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============ Authentication APIs ============
export const registerUser = async (email, password, username) => {
  const response = await api.post('/auth/register', { email, password, username });
  return response.data;
};

// Login — validate credentials and receive JWT directly
export const loginUser = async (email, password) => {
  const response = await api.post('/auth/login', { email, password });
  if (response.data.success) {
    localStorage.setItem('token', response.data.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.data.user));
  }
  return response.data;
};

// Login Step 2 — verify OTP, receive JWT
export const loginVerifyOTP = async (email, otp) => {
  const response = await api.post('/auth/login/verify-otp', { email, otp });
  if (response.data.success) {
    localStorage.setItem('token', response.data.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.data.user));
  }
  return response.data;
};

export const verifyOTP = async (email, otp) => {
  const response = await api.post('/auth/verify-otp', { email, otp });
  if (response.data.success) {
    localStorage.setItem('token', response.data.data.token);
    localStorage.setItem('user', JSON.stringify(response.data.data.user));
  }
  return response.data;
};

export const resendOTP = async (email) => {
  const response = await api.post('/auth/resend-otp', { email });
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

// ============ Problems APIs ============
export const getProblems = async (params = {}) => {
  const response = await api.get('/problems', { params });
  return response.data;
};

export const getProblem = async (id) => {
  const response = await api.get(`/problems/${id}`);
  return response.data;
};

export const createProblem = async (problemData) => {
  const response = await api.post('/problems', problemData);
  return response.data;
};

export const updateProblem = async (id, problemData) => {
  const response = await api.put(`/problems/${id}`, problemData);
  return response.data;
};

export const deleteProblem = async (id) => {
  const response = await api.delete(`/problems/${id}`);
  return response.data;
};

// ============ Contests APIs ============
export const getContests = async (params = {}) => {
  const response = await api.get('/contests', { params });
  return response.data;
};

export const getContest = async (id) => {
  const response = await api.get(`/contests/${id}`);
  return response.data;
};

export const createContest = async (contestData) => {
  const response = await api.post('/contests', contestData);
  return response.data;
};

export const updateContest = async (id, contestData) => {
  const response = await api.put(`/contests/${id}`, contestData);
  return response.data;
};

// ============ Submissions APIs ============
export const submitSolution = async (submissionData) => {
  const response = await api.post('/submissions', submissionData);
  return response.data;
};

export const getSubmission = async (id) => {
  const response = await api.get(`/submissions/${id}`);
  return response.data;
};

export const getUserSubmissions = async (params = {}) => {
  const response = await api.get('/submissions/my-submissions', { params });
  return response.data;
};

export default api;

