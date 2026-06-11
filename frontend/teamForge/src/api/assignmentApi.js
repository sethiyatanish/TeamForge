import api from './axios'

export const assignEmployee = (projectId, data) =>
  api.post(`/projects/${projectId}/assign`, data)

export const unassignEmployee = (projectId, employeeId) =>
  api.delete(`/projects/${projectId}/unassign/${employeeId}`)

export const updateAssignment = (projectId, employeeId, data) =>
  api.put(`/projects/${projectId}/assignment/${employeeId}`, data)

export const getProjectFinancials = (projectId) =>
  api.get(`/projects/${projectId}/financials`)