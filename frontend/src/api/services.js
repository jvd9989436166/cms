import api from "./axiosConfig";

// ---------------- Auth ----------------
export const authService = {
  login: (data) => api.post("/auth/login", data),
  register: (data) => api.post("/auth/register", data),
  logout: () => api.post("/auth/logout"),
  checkEmail: (data) => api.post("/auth/forgot-password/check-email", data),
  resetPassword: (data) => api.post("/auth/forgot-password/reset", data),
};

// ---------------- Shipping / Tracking (public) ----------------
export const shippingService = {
  calculateCost: (data) => api.post("/shipping/calculate", data),
};

export const trackingService = {
  track: (trackingNumber) => api.get(`/tracking/${trackingNumber}`),
};

// ---------------- Customer ----------------
export const customerService = {
  bookCourier: (data) => api.post("/customer/couriers/book", data),
  getMyBookings: (params) => api.get("/customer/couriers", { params }),
  getCourierById: (id) => api.get(`/customer/couriers/${id}`),
  cancelBooking: (id) => api.put(`/customer/couriers/${id}/cancel`),
  getInvoice: (id) => api.get(`/customer/couriers/${id}/invoice`),
  getProfile: () => api.get("/customer/profile"),
  updateProfile: (data) => api.put("/customer/profile", data),
  getNotifications: () => api.get("/customer/notifications"),
  markAllNotificationsRead: () => api.put("/customer/notifications/read-all"),
};

// ---------------- Admin ----------------
export const adminService = {
  getDashboard: () => api.get("/admin/dashboard"),
  getCustomers: (params) => api.get("/admin/customers", { params }),
  deleteCustomer: (id) => api.delete(`/admin/customers/${id}`),
  getAgents: (params) => api.get("/admin/agents", { params }),
  getAvailableAgents: () => api.get("/admin/agents/available"),
  deleteAgent: (id) => api.delete(`/admin/agents/${id}`),
  getAllCouriers: (params) => api.get("/admin/couriers", { params }),
  searchCouriers: (params) => api.get("/admin/couriers/search", { params }),
  getCourierById: (id) => api.get(`/admin/couriers/${id}`),
  assignAgent: (id, data) => api.put(`/admin/couriers/${id}/assign`, data),
  updateStatus: (id, data) => api.put(`/admin/couriers/${id}/status`, data),
  confirmDelivery: (id) => api.put(`/admin/couriers/${id}/confirm-delivery`),
  editCourier: (id, data) => api.put(`/admin/couriers/${id}/edit`, data),
  deleteCourier: (id) => api.delete(`/admin/couriers/${id}`),
  getIssues: () => api.get("/admin/issues"),
  resolveIssue: (id) => api.put(`/admin/issues/${id}/resolve`),
  notifyCustomer: (id) => api.put(`/admin/issues/${id}/notify-customer`),
  rejectIssue: (id) => api.put(`/admin/issues/${id}/reject`),
  getMyProfile: () => api.get("/admin/profile"),
  updateMyProfile: (data) => api.put("/admin/profile", data),
};

// ---------------- Agent ----------------
export const agentService = {
  getMyDeliveries: (params) => api.get("/agent/deliveries", { params }),
  acceptDelivery: (id) => api.put(`/agent/deliveries/${id}/accept`),
  updateStatus: (id, data) => api.put(`/agent/deliveries/${id}/status`, data),
  getProfile: () => api.get("/agent/profile"),
  updateProfile: (data) => api.put("/agent/profile", data),
  reportIssue: (data) => api.post("/agent/issues", data),
};
