import axios from 'axios';

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/+$/, '') || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

export const fetchTasks = async (params = {}) => {
  const cleanParams = {};
  if (params.filter && params.filter !== 'all') cleanParams.filter = params.filter;
  if (params.priority && params.priority !== 'all') cleanParams.priority = params.priority;
  if (params.search && params.search.trim()) cleanParams.search = params.search.trim();
  if (params.sort) cleanParams.sort = params.sort;

  const { data } = await api.get('/tasks', { params: cleanParams });
  return data.data;
};

export const fetchTaskStats = async () => {
  const { data } = await api.get('/tasks/stats');
  return data.data;
};

export const createTask = async (payload) => {
  const { data } = await api.post('/tasks', payload);
  return data;
};

export const updateTask = async (id, payload) => {
  const { data } = await api.put(`/tasks/${id}`, payload);
  return data;
};

export const toggleTaskCompletion = async (id) => {
  const { data } = await api.patch(`/tasks/${id}/toggle`);
  return data;
};

export const deleteTask = async (id) => {
  const { data } = await api.delete(`/tasks/${id}`);
  return data;
};

export const extractErrorMessage = (error, fallback = 'Đã xảy ra lỗi, vui lòng thử lại') => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ERR_NETWORK') {
    return 'Không thể kết nối đến máy chủ Backend. Hãy kiểm tra server Node.js đã chạy chưa.';
  }
  return error?.message || fallback;
};
