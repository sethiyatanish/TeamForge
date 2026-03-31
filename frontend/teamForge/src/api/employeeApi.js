import api from './axios'

export const addEmployee = (data) =>
  api.post('/employees', data)

export const getMyEmployees = () =>
  api.get('/employees')