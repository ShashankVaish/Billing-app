import axios from 'axios';

const api = axios.create({ baseURL: window.electron?.apiUrl || 'http://127.0.0.1:5000/api' });

export const getBills = (params) => api.get('/bills', { params });
export const getBill  = (id)     => api.get(`/bills/${id}`);
export const createBill = (data) => api.post('/bills', data);
export const updateBill = (id, data) => api.put(`/bills/${id}`, data);
export const deleteBill = (id)   => api.delete(`/bills/${id}`);
export const getStats   = ()     => api.get('/stats');
