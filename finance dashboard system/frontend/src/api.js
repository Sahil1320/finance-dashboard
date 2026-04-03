const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

/**
 * Enhanced fetch wrapper that auto-injects JWT token
 */
const fetchAPI = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }
  
  return data;
};

export const authAPI = {
  login: (credentials) => fetchAPI('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (userData) => fetchAPI('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  getMe: () => fetchAPI('/auth/me'),
};

export const dashboardAPI = {
  getSummary: () => fetchAPI('/dashboard/summary'),
  getMonthlyTrends: () => fetchAPI('/dashboard/monthly-trends?months=6'),
  getCategoryTotals: () => fetchAPI('/dashboard/category-totals'),
  getRecentActivity: () => fetchAPI('/dashboard/recent?limit=5'),
};

export const recordsAPI = {
  getAll: (qs = '') => fetchAPI(`/records${qs}`),
};
