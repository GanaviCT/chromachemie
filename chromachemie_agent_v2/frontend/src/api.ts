import axios from 'axios';

export const API_BASE_URL = (import.meta as any).env.VITE_API_URL || 'http://localhost:8000/api';

export const validatePO = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await axios.post(`${API_BASE_URL}/validate-po`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

export const getAuditLogs = async (organization?: string) => {
  const response = await axios.get(`${API_BASE_URL}/audit-logs`, {
    params: { organization }
  });
  return response.data;
};

export const getCASLibrary = async () => {
  const response = await axios.get(`${API_BASE_URL}/cas-library`);
  return response.data;
};

export const updateCASMapping = async (mapping: { cas_number: string, common_name: string, internal_name: string }) => {
  const response = await axios.post(`${API_BASE_URL}/cas-library`, mapping);
  return response.data;
};

export const getCustomsChecklist = async (category: string) => {
  const response = await axios.get(`${API_BASE_URL}/customs-checklist/${category}`);
  return response.data;
};

export const getVendors = async (category?: string) => {
  const response = await axios.get(`${API_BASE_URL}/vendors`, {
    params: { category }
  });
  return response.data;
};

export const getDashboardStats = async (organization?: string) => {
  const response = await axios.get(`${API_BASE_URL}/dashboard/stats`, {
    params: { organization }
  });
  return response.data;
};

export const getRecentActivity = async () => {
  const response = await axios.get(`${API_BASE_URL}/dashboard/recent-activity`);
  return response.data;
};
