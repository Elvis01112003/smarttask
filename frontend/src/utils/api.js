import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export const getTasks = (params) => api.get('/tasks', { params });
export const createTask = (data) => api.post('/tasks', data);
export const updateTask = (id, data) => api.put(`/tasks/${id}`, data);
export const deleteTask = (id) => api.delete(`/tasks/${id}`);
export const getTags = () => api.get('/tags');

// AI
export const aiPrioritize = () => api.post('/ai/prioritize');
export const aiSuggest = (data) => api.post('/ai/suggest', data);
export const aiSummarize = () => api.get('/ai/summarize');

export default api;
