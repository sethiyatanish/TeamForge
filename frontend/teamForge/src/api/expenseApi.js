import api from './axios'

export const addExpense = (data) =>
  api.post('/expenses', data)

export const getMyExpenses = () =>
  api.get('/expenses/my')

export const getCompanyExpenses = (companyId) =>
  api.get(`/expenses/company/${companyId}`)