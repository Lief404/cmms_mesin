// D:\cmms\client\src\api.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api'  // HARDCODE DULU (biar pasti jalan)
});

export const getMachines = () => api.get('/machines');
export const createWorkOrder = (data) => api.post('/workorders', data);
export const completeWorkOrder = (id) => api.put(`/workorders/${id}/complete`);
export const createTask = (data) => api.post('/workorders/tasks', data);
export const getHistory = (id) => api.get(`/workorders/history/${id}`);
export const downloadReport = (id) => api.get(`/reports/${id}`, { responseType: 'blob' });