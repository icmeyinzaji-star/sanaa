import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Base URL - change this to your backend URL
// For mobile emulator, use your computer's IP instead of localhost
const API_BASE_URL = 'http://192.168.1.173:3000/api/v1'; // Include API version

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = await AsyncStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh-token`, {
            refreshToken,
          });

          const { accessToken, refreshToken: newRefreshToken } = response.data.data;

          await AsyncStorage.setItem('accessToken', accessToken);
          await AsyncStorage.setItem('refreshToken', newRefreshToken);

          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'user']);
      }
    }

    return Promise.reject(error);
  }
);

// API Service methods organized by feature
export const audioAPI = {
  getAll: async (params = {}) => {
    const response = await api.get('/audio', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/audio/${id}`);
    return response.data;
  },

  getFeatured: async (params = {}) => {
    const response = await api.get('/audio/featured', { params });
    return response.data;
  },

  getNewReleases: async (params = {}) => {
    const response = await api.get('/audio/new-releases', { params });
    return response.data;
  },

  getTrending: async (params = {}) => {
    const response = await api.get('/audio/trending', { params });
    return response.data;
  },

  getByCategory: async (categorySlug, params = {}) => {
    const response = await api.get(`/audio/category/${categorySlug}`, { params });
    return response.data;
  },

  getByArtist: async (artistId, params = {}) => {
    const response = await api.get(`/audio/artist/${artistId}`, { params });
    return response.data;
  },

  search: async (query, params = {}) => {
    const response = await api.get('/audio/search', { params: { q: query, ...params } });
    return response.data;
  },

  stream: async (id) => {
    const response = await api.get(`/audio/${id}/stream`);
    return response.data;
  },

  trackPlay: async (id, data) => {
    const response = await api.post(`/audio/${id}/play`, data);
    return response.data;
  },

  updateProgress: async (id, data) => {
    const response = await api.post(`/audio/${id}/progress`, data);
    return response.data;
  },
};

export const videoAPI = {
  getAll: async (params = {}) => {
    const response = await api.get('/videos', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/videos/${id}`);
    return response.data;
  },

  getFeatured: async (params = {}) => {
    const response = await api.get('/videos/featured', { params });
    return response.data;
  },

  getByCategory: async (categoryId, params = {}) => {
    const response = await api.get(`/videos/category/${categoryId}`, { params });
    return response.data;
  },

  search: async (query, params = {}) => {
    const response = await api.get('/videos/search', { params: { q: query, ...params } });
    return response.data;
  },

  getStream: async (id, quality) => {
    const response = await api.get(`/videos/${id}/stream`, { params: { quality } });
    return response.data;
  },
};

export const categoryAPI = {
  getAll: async () => {
    const response = await api.get('/categories');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/categories/${id}`);
    return response.data;
  },
};

export const recommendationAPI = {
  getAll: async (params = {}) => {
    const response = await api.get('/recommendations', { params });
    return response.data;
  },

  getAudio: async (params = {}) => {
    const response = await api.get('/recommendations/audio', { params });
    return response.data;
  },

  getVideo: async (params = {}) => {
    const response = await api.get('/recommendations/video', { params });
    return response.data;
  },

  getTrending: async (params = {}) => {
    const response = await api.get('/recommendations/trending', { params });
    return response.data;
  },
};

export const watchHistoryAPI = {
  getAll: async (params = {}) => {
    const response = await api.get('/watch-history', { params });
    return response.data;
  },

  getContinueWatching: async (params = {}) => {
    const response = await api.get('/watch-history/continue-watching', { params });
    return response.data;
  },

  updateProgress: async (videoId, data) => {
    const response = await api.put(`/watch-history/${videoId}`, data);
    return response.data;
  },
};

export const streamingAPI = {
  getContinueWatching: async (params = {}) => {
    const response = await api.get('/streaming/continue-watching', { params });
    return response.data;
  },

  getListenHistory: async (params = {}) => {
    const response = await api.get('/streaming/listen-history', { params });
    return response.data;
  },
};

export const lyricsAPI = {
  getLyrics: async (track, artist, duration) => {
    const params = new URLSearchParams({ track, artist });
    if (duration) params.append('duration', duration.toString());
    const response = await api.get(`/lyrics/get?${params.toString()}`);
    return response.data;
  },
};

export const playlistAPI = {
  getAll: async (params = {}) => {
    const response = await api.get('/playlists', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/playlists/${id}`);
    return response.data;
  },

  create: async (data) => {
    const response = await api.post('/playlists', data);
    return response.data;
  },

  update: async (id, data) => {
    const response = await api.put(`/playlists/${id}`, data);
    return response.data;
  },

  delete: async (id) => {
    const response = await api.delete(`/playlists/${id}`);
    return response.data;
  },

  addTrack: async (playlistId, trackId) => {
    const response = await api.post(`/playlists/${playlistId}/tracks`, { trackId });
    return response.data;
  },

  removeTrack: async (playlistId, trackId) => {
    const response = await api.delete(`/playlists/${playlistId}/tracks/${trackId}`);
    return response.data;
  },

  reorderTracks: async (playlistId, trackIds) => {
    const response = await api.put(`/playlists/${playlistId}/reorder`, { trackIds });
    return response.data;
  },

  getUserPlaylists: async () => {
    const response = await api.get('/playlists/user');
    return response.data;
  },

  getFeatured: async (params = {}) => {
    const response = await api.get('/playlists/featured', { params });
    return response.data;
  },

  getRecommendations: async (params = {}) => {
    const response = await api.get('/playlists/recommendations', { params });
    return response.data;
  },
};

export const podcastAPI = {
  getAll: async (params = {}) => {
    const response = await api.get('/podcasts', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/podcasts/${id}`);
    return response.data;
  },

  getEpisodes: async (podcastId, params = {}) => {
    const response = await api.get(`/podcasts/${podcastId}/episodes`, { params });
    return response.data;
  },

  getFeatured: async (params = {}) => {
    const response = await api.get('/podcasts/featured', { params });
    return response.data;
  },

  getCategories: async () => {
    const response = await api.get('/podcasts/categories');
    return response.data;
  },

  subscribe: async (podcastId) => {
    const response = await api.post(`/podcasts/${podcastId}/subscribe`);
    return response.data;
  },

  unsubscribe: async (podcastId) => {
    const response = await api.delete(`/podcasts/${podcastId}/subscribe`);
    return response.data;
  },

  getSubscribed: async () => {
    const response = await api.get('/podcasts/subscribed');
    return response.data;
  },
};

export const radioAPI = {
  getAll: async (params = {}) => {
    const response = await api.get('/radio', { params });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/radio/${id}`);
    return response.data;
  },

  getFeatured: async (params = {}) => {
    const response = await api.get('/radio/featured', { params });
    return response.data;
  },

  getStationsByCountry: async (countryCode) => {
    const response = await api.get(`/radio/country/${countryCode}`);
    return response.data;
  },

  getStationsByGenre: async (genre) => {
    const response = await api.get(`/radio/genre/${genre}`);
    return response.data;
  },

  getPopular: async (params = {}) => {
    const response = await api.get('/radio/popular', { params });
    return response.data;
  },
};

export const chartAPI = {
  getAudioCharts: async (params = {}) => {
    const response = await api.get('/charts/audio', { params });
    return response.data;
  },

  getVideoCharts: async (params = {}) => {
    const response = await api.get('/charts/video', { params });
    return response.data;
  },

  getTrending: async (params = {}) => {
    const response = await api.get('/charts/trending', { params });
    return response.data;
  },

  getTopArtists: async (params = {}) => {
    const response = await api.get('/charts/artists', { params });
    return response.data;
  },

  getTopAlbums: async (params = {}) => {
    const response = await api.get('/charts/albums', { params });
    return response.data;
  },

  getNewReleases: async (params = {}) => {
    const response = await api.get('/charts/new-releases', { params });
    return response.data;
  },
};

export const artistAPI = {
  getProfile: async () => {
    const response = await api.get('/artists/me/profile');
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/artists/${id}`);
    return response.data;
  },

  getDashboard: async (artistId) => {
    const response = await api.get(`/artists/${artistId}/dashboard`);
    return response.data;
  },

  getTracks: async (artistId) => {
    const response = await api.get(`/artists/${artistId}/tracks`);
    return response.data;
  },

  getAlbums: async (artistId) => {
    const response = await api.get(`/artists/${artistId}/albums`);
    return response.data;
  },

  getRelated: async (artistId) => {
    const response = await api.get(`/artists/${artistId}/related`);
    return response.data;
  },

  follow: async (artistId) => {
    const response = await api.post(`/artists/${artistId}/follow`);
    return response.data;
  },

  unfollow: async (artistId) => {
    const response = await api.delete(`/artists/${artistId}/follow`);
    return response.data;
  },

  getFollowers: async (artistId, params = {}) => {
    const response = await api.get(`/artists/${artistId}/followers`, { params });
    return response.data;
  },

  getFollowed: async (params = {}) => {
    const response = await api.get('/artist-follow/followed', { params });
    return response.data;
  },

  search: async (query, params = {}) => {
    const response = await api.get('/artists/search', { params: { q: query, ...params } });
    return response.data;
  },
};

export const authAPI = {
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  updateProfile: async (userData) => {
    const response = await api.put('/auth/profile', userData);
    return response.data;
  },
};

export const likesAPI = {
  like: async (contentId, contentType = 'audio') => {
    const response = await api.post(`/likes`, { contentId, contentType });
    return response.data;
  },

  unlike: async (contentId) => {
    const response = await api.delete(`/likes/${contentId}`);
    return response.data;
  },

  check: async (contentId) => {
    const response = await api.get(`/likes/${contentId}/check`);
    return response.data;
  },

  getUserLikes: async (params = {}) => {
    const response = await api.get('/likes', { params });
    return response.data;
  },
};

export default api;