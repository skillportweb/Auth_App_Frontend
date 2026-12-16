import useAuth from "@/auth/store";
import { refreshToken } from "@/services/AuthServices";
import axios, {
  type InternalAxiosRequestConfig,
} from "axios";

const apiClient = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8083/api/v1",

  withCredentials: true,
  timeout: 10000,
});

// =====================================================
// REQUEST INTERCEPTOR
// =====================================================

apiClient.interceptors.request.use(
  (config) => {
    const accessToken = useAuth.getState().accessToken;

    // Support both JSON and FormData requests
    if (config.data instanceof FormData) {
      config.headers.delete("Content-Type");
    } else if (!config.headers.get("Content-Type")) {
      config.headers.set(
        "Content-Type",
        "application/json"
      );
    }

    // Attach access token
    if (accessToken) {
      config.headers.set(
        "Authorization",
        `Bearer ${accessToken}`
      );
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// =====================================================
// REFRESH TOKEN QUEUE
// =====================================================

let isRefreshing = false;

let pending: Array<
  (newToken: string | null) => void
> = [];

function queueRequest(
  callback: (newToken: string | null) => void
) {
  pending.push(callback);
}

function resolveQueue(newToken: string | null) {
  pending.forEach((callback) => callback(newToken));
  pending = [];
}

// =====================================================
// RESPONSE INTERCEPTOR
// =====================================================

apiClient.interceptors.response.use(
  (response) => response,

  async (error) => {
    const status = error.response?.status;

    const original = error.config as
      | (InternalAxiosRequestConfig & {
          _retry?: boolean;
        })
      | undefined;

    if (!original) {
      return Promise.reject(error);
    }

    // Refresh only for 401 responses
    if (status !== 401 || original._retry) {
      return Promise.reject(error);
    }

    // Don't refresh again for refresh API
    if (original.url?.includes("/auth/refresh")) {
      return Promise.reject(error);
    }

    original._retry = true;

    // Queue requests while refresh is in progress
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        queueRequest((newToken) => {
          if (!newToken) {
            reject(error);
            return;
          }

          original.headers.set(
            "Authorization",
            `Bearer ${newToken}`
          );

          resolve(apiClient(original));
        });
      });
    }

    isRefreshing = true;

    try {
      const loginResponse = await refreshToken();
      const newToken = loginResponse.accessToken;

      if (!newToken) {
        throw new Error("No access token received");
      }

      // Update Zustand authentication state
      useAuth.getState().changeLocalLoginData(
        newToken,
        loginResponse.user,
        true
      );

      // Retry queued requests
      resolveQueue(newToken);

      original.headers.set(
        "Authorization",
        `Bearer ${newToken}`
      );

      return apiClient(original);
    } catch (refreshError) {
      // Reject queued requests
      resolveQueue(null);

      // Clear authentication state
      useAuth.setState({
        accessToken: null,
        user: null,
        authState: false,
        authLoading: false,
      });

      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default apiClient;