import api from './axios'

export const assignEmployee = (projectId, data) =>
  api.post(`/projects/${projectId}/assign`, data)

export const getProjectFinancials = (projectId) =>
  api.get(`/projects/${projectId}/financials`)