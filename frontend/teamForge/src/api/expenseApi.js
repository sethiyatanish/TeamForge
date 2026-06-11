import api from './axios'

export const addExpense = (data) =>
  api.post('/expenses', data)

export const getMyExpenses = () =>
  api.get('/expenses/my')

export const getExpense = (id) =>
  api.get(`/expenses/${id}`)

export const updateExpense = (id, data) =>
  api.put(`/expenses/${id}`, data)

export const deleteExpense = (id) =>
  api.delete(`/expenses/${id}`)

export const getCompanyExpenses = (companyId) =>
  api.get(`/expenses/company/${companyId}`)