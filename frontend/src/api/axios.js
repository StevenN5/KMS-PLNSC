// src/api/axios.js
import axios from 'axios';

// === FIXED BASE URL (OPSI B) ===
const API_BASE_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const BACKEND_BASE_URL =
  process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';

console.log('🌐 Frontend Environment Check:', {
  API_BASE_URL,
  BACKEND_BASE_URL,
  NODE_ENV: process.env.NODE_ENV,
  REACT_APP_API_URL: process.env.REACT_APP_API_URL,
});

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  withCredentials: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

// ===============================
// REQUEST INTERCEPTOR
// ===============================
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // If formData → let browser set the correct headers
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    console.log(
      `🔄 ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`,
      {
        hasToken: !!token,
        data: config.data instanceof FormData ? '[FormData]' : config.data,
      }
    );

    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// ===============================
// RESPONSE INTERCEPTOR
// ===============================
api.interceptors.response.use(
  (response) => {
    console.log(`✅ ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    const errorDetails = {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      message: error.response?.data?.message || error.message,
    };

    console.error('❌ API Error:', errorDetails);

    // Auto-logout if unauthorized
    if (error.response?.status === 401) {
      console.log('🚪 Unauthorized → logout');
      localStorage.removeItem('token');
      localStorage.removeItem('userInfo');
      window.location.href = '/login';
    }

    // Detect network issues
    if (error.code === 'NETWORK_ERROR' || error.message === 'Network Error') {
      console.error('🌐 Network Error - Backend offline?');
    }

    return Promise.reject(error);
  }
);

// ===============================
// SAFE REQUEST WRAPPER (API UTILS)
// ===============================
export const apiUtils = {
  safeRequest: async (method, url, data = null, config = {}) => {
    try {
      console.log(`🔄 ${method.toUpperCase()} ${url}`);

      const response = await api({
        method,
        url,
        data,
        ...config,
      });

      return {
        success: true,
        data: response.data,
        status: response.status,
      };
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Network error occurred';

      console.error(`❌ ${method.toUpperCase()} ${url} failed:`, errorMessage);

      return {
        success: false,
        error: errorMessage,
        status: error.response?.status,
        data: error.response?.data,
      };
    }
  },

  safeGet: (url, config = {}) =>
    apiUtils.safeRequest('get', url, null, config),

  safePost: (url, data, config = {}) =>
    apiUtils.safeRequest('post', url, data, config),

  safePut: (url, data, config = {}) =>
    apiUtils.safeRequest('put', url, data, config),

  safeDelete: (url, config = {}) =>
    apiUtils.safeRequest('delete', url, null, config),

  // =============================
  // SMART HISTORY FETCH
  // =============================
  smartHistoryGet: async (type, userId = null) => {
    try {
      console.log(`🔄 Smart History: ${type}`, { userId });

      let endpoint = '';
      const params = userId ? { userId } : {};

      switch (type) {
        case 'exams':
          endpoint = '/activities/exam-history';
          params.limit = 20;
          break;

        case 'documents':
          endpoint = '/activities/viewed-documents';
          params.limit = 20;
          break;

        default:
          return {
            success: false,
            error: 'Invalid history type',
            useFallback: true,
          };
      }

      const result = await apiUtils.safeGet(endpoint, { params });

      if (result.success && result.data) {
        const data = result.data.data || result.data;
        const count =
          result.data.count || (Array.isArray(data) ? data.length : 0);

        return {
          success: true,
          data: {
            data: Array.isArray(data) ? data : [],
            count,
            pagination: result.data.pagination,
          },
          useFallback: false,
        };
      }

      return {
        success: true,
        data: { data: [], count: 0 },
        useFallback: true,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        useFallback: true,
        data: { data: [], count: 0 },
      };
    }
  },

  // TRACK DOCUMENT VIEW
  trackDocumentView: async (documentId) => {
    try {
      const result = await apiUtils.safePost('/activities/track-view', {
        documentId,
      });

      if (result.success) return { success: true };

      return apiUtils.safePost('/activities/track', {
        action: 'Viewed',
        document: `Document: ${documentId}`,
        documentId,
        type: 'document',
        category: 'document',
        icon: '📄',
      });
    } catch {
      return { success: false, useFallback: true };
    }
  },

  // TRACK EXAM
  trackExamActivity: async (examId, action, metadata = {}) => {
    try {
      return await apiUtils.safePost('/activities/track', {
        action,
        document: `Exam: ${examId}`,
        documentId: examId,
        type: 'exam',
        category: 'examination',
        icon: '📝',
        metadata: { examId, ...metadata },
      });
    } catch {
      return { success: false };
    }
  },

  healthCheck: async () => {
    try {
      return await apiUtils.safeGet('/health', { timeout: 5000 });
    } catch {
      return { success: false, error: 'Backend not reachable' };
    }
  },

  initializeApp: async () => {
    const health = await apiUtils.healthCheck();
    return health.success;
  },

  getBackendUrl: () => BACKEND_BASE_URL,

  batchTrack: async (activities) => {
    try {
      const results = await Promise.all(
        activities.map((act) => apiUtils.safePost('/activities/track', act))
      );

      return {
        success: true,
        results,
        successCount: results.filter((r) => r.success).length,
        total: activities.length,
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  },
};

export default api;
