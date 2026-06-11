import api from './axios'

export const addEmployee = (data) =>
  api.post('/employees', data)

export const getMyEmployees = () =>
  api.get('/employees')

export const getAllEmployees = () =>
  api.get('/employees/all')

export const getEmployee = (id) =>
  api.get(`/employees/${id}`)

export const updateEmployee = (id, data) =>
  api.put(`/employees/${id}`, data)

export const deleteEmployee = (id) =>
  api.delete(`/employees/${id}`)