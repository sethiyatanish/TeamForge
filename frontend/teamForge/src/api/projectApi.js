import api from './axios'

export const createProject = (data) =>
  api.post('/projects', data)

export const getMyProjects = () =>
  api.get('/projects')

export const getAllProjects = () =>
  api.get('/projects/all')

export const updateProject = (id, data) =>
  api.patch(`/projects/${id}`, data)

export const getProjectFinancials = (id) =>
  api.get(`/projects/${id}/financials`)