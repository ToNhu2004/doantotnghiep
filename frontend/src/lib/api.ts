import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

/**
 * Get token: prefer plain 'token' key, fallback to Zustand auth-storage.
 * This handles the case where the browser has auth-storage from a previous
 * session but the plain 'token' key is missing (e.g. first load after upgrade).
 */
function getToken(): string | null {
  const plain = localStorage.getItem("token");
  if (plain) return plain;
  // Fallback: read from Zustand persisted storage
  try {
    const raw = localStorage.getItem("auth-storage");
    if (raw) {
      const parsed = JSON.parse(raw);
      const t = parsed?.state?.token;
      if (t) {
        // Sync to plain key for future requests
        localStorage.setItem("token", t);
        return t;
      }
    }
  } catch {
    // ignore parse errors
  }
  return null;
}

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401/403 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      // Token present but expired/invalid — clear and redirect
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("auth-storage");
      window.location.href = "/login";
    }
    // 403 with a valid token = role/permission issue (e.g. non-admin hitting admin route) — don't redirect
    return Promise.reject(error);
  },
);

export default api;

// ==================== AUTH ====================
export const authApi = {
  register: (data: {
    email: string;
    username: string;
    full_name: string;
    phone?: string;
    password: string;
  }) => api.post("/auth/register", data),

  login: (email: string, password: string) =>
    api.post("/auth/login", { email, password }),

  forgotPassword: (email: string) =>
    api.post("/auth/forgot-password", { email }),

  resetPassword: (token: string, new_password: string) =>
    api.post("/auth/reset-password", { token, new_password }),

  changePassword: (old_password: string, new_password: string) =>
    api.post("/auth/change-password", { old_password, new_password }),

  getMe: () => api.get("/auth/me"),

  updateMe: (data: { full_name?: string; phone?: string; address?: string }) =>
    api.put("/auth/me", data),
};

// ==================== PRODUCTS ====================
export const productApi = {
  list: (params?: Record<string, unknown>) => api.get("/products", { params }),

  get: (id: number) => api.get(`/products/${id}`),

  getBySlug: (slug: string) => api.get(`/products/slug/${slug}`),

  create: (data: unknown) => api.post("/products", data),

  update: (id: number, data: unknown) => api.put(`/products/${id}`, data),

  delete: (id: number) => api.delete(`/products/${id}`),

  getCategories: () => api.get("/products/categories/all"),

  createCategory: (data: unknown) => api.post("/products/categories", data),

  updateCategory: (id: number, data: unknown) =>
    api.put(`/products/categories/${id}`, data),

  deleteCategory: (id: number) => api.delete(`/products/categories/${id}`),

  compare: (ids: number[]) => api.get(`/products/compare?ids=${ids.join(",")}`),

  getBrands: (params?: Record<string, unknown>) =>
    api.get("/products/brands", { params }),

  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return api.post("/products/upload-image", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
};

// ==================== ORDERS ====================
export const orderApi = {
  create: (data: unknown) => api.post("/orders", data),

  myOrders: (params?: Record<string, unknown>) =>
    api.get("/orders", { params }),

  get: (id: number) => api.get(`/orders/${id}`),

  cancel: (id: number) => api.post(`/orders/${id}/cancel`),

  adminAll: (params?: Record<string, unknown>) =>
    api.get("/orders/admin/all", { params }),

  updateStatus: (id: number, status: string) =>
    api.put(`/orders/admin/${id}/status`, { status }),
};

// ==================== WALLET ====================
export const walletApi = {
  getBalance: () => api.get("/wallet/balance"),

  transactions: (params?: Record<string, unknown>) =>
    api.get("/wallet/transactions", { params }),

  adminTopup: (userId: number, amount: number) =>
    api.post(`/wallet/admin/topup/${userId}`, { amount }),
};

// ==================== DEPOSIT REQUESTS ====================
export const depositApi = {
  // User
  submit: (data: { amount: number; note?: string }) =>
    api.post("/wallet/deposit", data),
  list: (params?: { page?: number; limit?: number; status?: string }) =>
    api.get("/wallet/deposit", { params }),
  // Admin
  adminList: (params?: {
    page?: number;
    limit?: number;
    status?: string;
    user_id?: number;
  }) => api.get("/wallet/admin/deposits", { params }),
  approve: (id: number, data?: { admin_note?: string }) =>
    api.post(`/wallet/admin/deposits/${id}/approve`, data || {}),
  reject: (id: number, data?: { admin_note?: string }) =>
    api.post(`/wallet/admin/deposits/${id}/reject`, data || {}),
};

// ==================== REVIEWS ====================
export const reviewApi = {
  list: (params?: Record<string, unknown>) => api.get("/reviews", { params }),

  stats: (productId: number) => api.get(`/reviews/product/${productId}/stats`),

  create: (data: {
    product_id: number;
    rating: number;
    title?: string;
    comment?: string;
  }) => api.post("/reviews", data),

  update: (
    id: number,
    data: { rating?: number; title?: string; comment?: string },
  ) => api.put(`/reviews/${id}`, data),

  delete: (id: number) => api.delete(`/reviews/${id}`),
};

// ==================== WISHLIST ====================
export const wishlistApi = {
  get: () => api.get("/wishlist"),

  add: (productId: number) => api.post(`/wishlist/${productId}`),

  remove: (productId: number) => api.delete(`/wishlist/${productId}`),

  check: (productId: number) => api.get(`/wishlist/check/${productId}`),
};

// ==================== COUPONS ====================
export const couponApi = {
  apply: (code: string, order_amount: number) =>
    api.post("/coupons/apply", { code, order_amount }),

  list: (params?: Record<string, unknown>) => api.get("/coupons", { params }),

  create: (data: unknown) => api.post("/coupons", data),

  update: (id: number, data: unknown) => api.put(`/coupons/${id}`, data),

  delete: (id: number) => api.delete(`/coupons/${id}`),
};

// ==================== NOTIFICATIONS ====================
export const notificationApi = {
  list: (params?: Record<string, unknown>) =>
    api.get("/notifications", { params }),

  unreadCount: () => api.get("/notifications/unread-count"),

  markRead: (id: number) => api.put(`/notifications/${id}/read`),

  markAllRead: () => api.put("/notifications/read-all"),

  delete: (id: number) => api.delete(`/notifications/${id}`),
};

// ==================== BANNERS ====================
export const bannerApi = {
  list: () => api.get("/banners"),

  adminAll: () => api.get("/banners/admin/all"),

  create: (data: unknown) => api.post("/banners", data),

  update: (id: number, data: unknown) => api.put(`/banners/${id}`, data),

  delete: (id: number) => api.delete(`/banners/${id}`),
};

// ==================== CHAT ====================
export const chatApi = {
  send: (message: string, history: { role: string; content: string }[] = []) =>
    api.post("/chat", { message, history }),
};

// ==================== ADMIN ====================
export const adminApi = {
  stats: (params?: {
    group_by?: "day_of_week" | "week_of_month" | "month_of_year";
    year?: number;
    month?: number;
    week?: number;
  }) => api.get("/admin/stats", { params }),

  users: (params?: Record<string, unknown>) =>
    api.get("/admin/users", { params }),

  toggleUser: (id: number) => api.put(`/admin/users/${id}/toggle`),

  changeRole: (id: number, role: string) =>
    api.put(`/admin/users/${id}/role?role=${role}`),
};

// ==================== SUPPORT CHAT ====================
export const supportApi = {
  getMyConversation: () => api.get("/support/my-conversation"),
  getConversations: (params?: Record<string, unknown>) =>
    api.get("/support/conversations", { params }),
  getMessages: (convId: number, params?: Record<string, unknown>) =>
    api.get(`/support/conversations/${convId}/messages`, { params }),
  markRead: (convId: number) =>
    api.post(`/support/conversations/${convId}/read`),
  closeConversation: (convId: number) =>
    api.patch(`/support/conversations/${convId}/status`, { status: "closed" }),
};
