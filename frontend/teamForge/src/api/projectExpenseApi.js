import api from './axios'

export const addProjectExpense = (projectId, data) =>
  api.post(`/projects/${projectId}/expenses`, data)

export const deleteProjectExpense = (id) =>
  api.delete(`/projects/expenses/${id}`)
