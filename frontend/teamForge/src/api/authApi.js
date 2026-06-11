import api from './axios'

export const registerAdmin = (data) =>
  api.post('/auth/register', data)

export const loginUser = (data) =>
  api.post('/auth/login', data)

export const getCurrentUser = () =>
  api.get('/auth/me')

export const updateProfile = (data) =>
  api.put('/auth/profile', data)

export const createAgent = (data) =>
  api.post('/auth/admin/create-agent', data)