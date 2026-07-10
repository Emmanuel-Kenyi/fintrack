import api from "./client";

export const authApi = {
  register: (payload) => api.post("/auth/register/", payload),
  login: (payload) => api.post("/auth/login/", payload),
  logout: (refresh) => api.post("/auth/logout/", { refresh }),
  me: () => api.get("/auth/me/"),
  updateProfile: (payload) => api.put("/auth/profile/", payload),
  changePassword: (payload) => api.put("/auth/change-password/", payload),
  requestPasswordReset: (payload) => api.post("/auth/password-reset/", payload),
  confirmPasswordReset: (payload) => api.post("/auth/password-reset/confirm/", payload),
};

export const accountsApi = {
  list: () => api.get("/accounts/"),
  create: (payload) => api.post("/accounts/", payload),
  update: (id, payload) => api.put(`/accounts/${id}/`, payload),
  remove: (id) => api.delete(`/accounts/${id}/`),
};

export const categoriesApi = {
  list: () => api.get("/categories/"),
  create: (payload) => api.post("/categories/", payload),
  update: (id, payload) => api.put(`/categories/${id}/`, payload),
  remove: (id) => api.delete(`/categories/${id}/`),
};

export const transactionsApi = {
  list: (params) => api.get("/transactions/", { params }),
  get: (id) => api.get(`/transactions/${id}/`),
  create: (payload) => api.post("/transactions/", payload),
  update: (id, payload) => api.put(`/transactions/${id}/`, payload),
  remove: (id) => api.delete(`/transactions/${id}/`),
};

export const budgetsApi = {
  list: () => api.get("/budgets/"),
  create: (payload) => api.post("/budgets/", payload),
  update: (id, payload) => api.put(`/budgets/${id}/`, payload),
  remove: (id) => api.delete(`/budgets/${id}/`),
};

export const savingsApi = {
  list: () => api.get("/savings-goals/"),
  create: (payload) => api.post("/savings-goals/", payload),
  update: (id, payload) => api.put(`/savings-goals/${id}/`, payload),
  remove: (id) => api.delete(`/savings-goals/${id}/`),
};

export const reportsApi = {
  dashboard: () => api.get("/reports/dashboard/"),
  monthlySummary: () => api.get("/reports/monthly-summary/"),
  categoryExpenses: () => api.get("/reports/category-expenses/"),
  budgetPerformance: () => api.get("/reports/budget-performance/"),
};

export const notificationsApi = {
  list: () => api.get("/notifications/"),
  markRead: (id) => api.put(`/notifications/${id}/read/`),
};
