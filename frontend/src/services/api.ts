import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { useAuthStore } from '../store/authStore';

// Utility function to get tokens from storage
const getTokensFromStorage = () => {
  return {
    accessToken: localStorage.getItem('accessToken'),
    refreshToken: localStorage.getItem('refreshToken'),
  };
};

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: (import.meta as any).env?.VITE_API_URL || 'http://localhost:3000/api/v1',
  timeout: 30000,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Get token from localStorage
    const accessToken = localStorage.getItem('accessToken');

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    // Set Content-Type based on request data type
    if (config.data instanceof FormData) {
      // Let browser set Content-Type with boundary for FormData
      delete config.headers['Content-Type'];
    } else if (!config.headers['Content-Type']) {
      config.headers['Content-Type'] = 'application/json';
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 errors (unauthorized)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Try to refresh token from storage
        const { refreshToken } = getTokensFromStorage();

        if (refreshToken) {
          const response = await axios.post(
            `${(import.meta as any).env?.VITE_API_URL || 'http://localhost:3000/api/v1'}/auth/refresh-token`,
            { refreshToken }
          );

          const { accessToken, refreshToken: newRefreshToken } = response.data.data;

          // Update storage directly
          localStorage.setItem('accessToken', accessToken);
          localStorage.setItem('refreshToken', newRefreshToken);

          // Retry original request
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed, clear storage and redirect to login
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

// API methods
export const apiService = {
  // Auth
  auth: {
    register: (data: { email: string; password: string; full_name: string }) =>
      api.post('/auth/register', data),
    login: (data: { email: string; password: string }) =>
      api.post('/auth/login', data),
    logout: () => api.post('/auth/logout'),
    getProfile: () => api.get('/auth/profile'),
    updateProfile: (data: any) => api.put('/auth/profile', data),
    changePassword: (data: { currentPassword: string; newPassword: string }) =>
      api.put('/auth/change-password', data),
  },

  // Videos
  videos: {
    getAll: (params?: any) => api.get('/videos', { params }),
    getFeatured: (params?: any) => api.get('/videos/featured', { params }),
    getById: (id: string) => api.get(`/videos/${id}`),
    search: (query: string, params?: any) =>
      api.get('/videos/search', { params: { q: query, ...params } }),
    getByCategory: (categoryId: string, params?: any) =>
      api.get(`/videos/category/${categoryId}`, { params }),
    getStream: (id: string, quality?: string) =>
      api.get(`/videos/${id}/stream`, { params: { quality } }),
  },

  // Categories
  categories: {
    getAll: () => api.get('/categories'),
    getById: (id: string) => api.get(`/categories/${id}`),
    getSubcategories: (parentId: string) =>
      api.get(`/categories/${parentId}/subcategories`),
  },

  // Subscriptions
  subscriptions: {
    getPlans: () => api.get('/subscriptions/plans'),
    getPlan: (id: string) => api.get(`/subscriptions/plans/${id}`),
    getCurrent: () => api.get('/subscriptions/current'),
    create: (data: { plan_id: string; payment_method: string }) =>
      api.post('/subscriptions', data),
    cancel: (id: string) => api.post(`/subscriptions/${id}/cancel`),
    pause: (id: string) => api.post(`/subscriptions/${id}/pause`),
    resume: (id: string) => api.post(`/subscriptions/${id}/resume`),
    getHistory: () => api.get('/subscriptions/history'),
  },

  // Audio
  audio: {
    getAll: (params?: any) => api.get('/audio', { params }),
    getById: (id: string) => api.get(`/audio/${id}`),
    stream: (id: string) => api.get(`/audio/${id}/stream`),
    trackPlay: (id: string, data: { duration_listened_seconds?: number; total_duration_seconds?: number; device_type?: string }) =>
      api.post(`/audio/${id}/play`, data),
    updateProgress: (id: string, data: { listened_duration_seconds: number; total_duration_seconds?: number }) =>
      api.post(`/audio/${id}/progress`, data),
    getByArtist: (artistId: string, params?: any) => api.get(`/audio/artist/${artistId}`, { params }),
    getByCategory: (categorySlug: string, params?: any) => api.get(`/audio/category/${categorySlug}`, { params }),
    search: (query: string, params?: any) =>
      api.get('/audio/search', { params: { q: query, ...params } }),
    upload: (data: FormData) => api.post('/upload/audio', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  },

  // Streaming
  streaming: {
    getContinueListening: (params?: any) => api.get('/streaming/continue-listening', { params }),
    getContinueWatching: (params?: any) => api.get('/streaming/continue-watching', { params }),
    getListenHistory: (params?: any) => api.get('/streaming/listen-history', { params }),
    getWatchHistory: (params?: any) => api.get('/streaming/watch-history', { params }),
  },

  // Watch History
  watchHistory: {
    getAll: (params?: any) => api.get('/watch-history', { params }),
    getContinueWatching: (params?: any) =>
      api.get('/watch-history/continue-watching', { params }),
    getVideoProgress: (videoId: string) =>
      api.get(`/watch-history/${videoId}`),
    updateProgress: (videoId: string, data: { watched_duration_seconds: number; total_duration_seconds?: number }) =>
      api.put(`/watch-history/${videoId}`, data),
    delete: (id: string) => api.delete(`/watch-history/${id}`),
    clear: () => api.delete('/watch-history'),
  },

  // Artists
  artists: {
    getProfile: () => api.get('/artists/me/profile'),
    createProfile: (data: any) => api.post('/artists', data),
    updateProfile: (data: any) => api.put('/artists/profile', data),
    getDashboard: (artistId: string) => api.get(`/artists/${artistId}/dashboard`),
    getTracks: (artistId: string) => api.get(`/artists/${artistId}/tracks`),
    getEarnings: (artistId: string, params?: any) => api.get(`/monetization/earnings/${artistId}`, { params }),
    getEarningsHistory: (artistId: string, params?: any) => api.get(`/monetization/earnings/${artistId}/history`, { params }),
  },

  // Video Upload
  videoUpload: {
    upload: (formData: FormData) => api.post('/video-upload/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 600000, // 10 minutes for large video uploads
      onUploadProgress: (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / (progressEvent.total || 1));
        console.log(`Upload progress: ${percentCompleted}%`);
      },
    }),
    getConfig: () => api.get('/video-upload/upload-config'),
    getMyVideos: (params?: any) => api.get('/video-upload/my-videos', { params }),
    getUploadStatus: (videoId: string) => api.get(`/video-upload/upload/status/${videoId}`),
    deleteVideo: (videoId: string) => api.delete(`/video-upload/${videoId}`),
  },

  // Monetization
  monetization: {
    getSubscriptionPlans: () => api.get('/monetization/subscription-plans'),
    createPayment: (data: { amount: number; provider: string; phone_number: string }) =>
      api.post('/monetization/payments', data),
    getPaymentStatus: (reference: string) => api.get(`/monetization/payments/${reference}`),
    getPaymentHistory: (params?: any) => api.get('/monetization/payments', { params }),
    createSubscription: (data: { plan_id: string; payment_method: string }) =>
      api.post('/monetization/subscriptions', data),
    getActiveSubscription: () => api.get('/monetization/subscriptions/active'),
  },

  // Admin
  admin: {
    getRevenueStats: (params?: any) => api.get('/monetization/admin/revenue-stats', { params }),
    getAllArtists: (params?: any) => api.get('/admin/artists', { params }),
    approveArtist: (artistId: string) => api.post(`/admin/artists/${artistId}/approve`),
    rejectArtist: (artistId: string, data: { reason: string }) => api.post(`/admin/artists/${artistId}/reject`, data),
    getAllContent: (params?: any) => api.get('/admin/content', { params }),
    approveContent: (contentId: string) => api.post(`/admin/content/${contentId}/approve`),
    rejectContent: (contentId: string, data: { reason: string }) => api.post(`/admin/content/${contentId}/reject`, data),
  },

  // Recommendations
  recommendations: {
    getAll: (params?: any) => api.get('/recommendations', { params }),
    getAudio: (params?: any) => api.get('/recommendations/audio', { params }),
    getVideo: (params?: any) => api.get('/recommendations/video', { params }),
    getTrending: (params?: any) => api.get('/recommendations/trending', { params }),
    getSimilar: (contentId: string, contentType: string, params?: any) =>
      api.get(`/recommendations/similar/${contentId}`, { params: { content_type: contentType, ...params } }),
  },
};

export default api;
