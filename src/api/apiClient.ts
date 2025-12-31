
type RequestOptions = RequestInit & {
    skipAuth?: boolean;
};

class ApiClient {
    private baseUrl: string;
    private accessToken: string | null = null;
    private refreshPromise: Promise<boolean> | null = null;
    private useLocalStorage: boolean = true;

    constructor(baseUrl: string = "/MyaccountApi/v1") {
        this.baseUrl = baseUrl;
        // Check if we have a token in localStorage (remember me was checked)
        if (typeof window !== 'undefined') {
            this.useLocalStorage = localStorage.getItem('refreshToken') !== null;
        }
    }

    setAccessToken(token: string | null) {
        this.accessToken = token;
    }

    getAccessToken() {
        return this.accessToken;
    }

    setRememberMe(rememberMe: boolean) {
        this.useLocalStorage = rememberMe;
    }

    private getStorage(): Storage | null {
        if (typeof window === 'undefined') return null;
        return this.useLocalStorage ? localStorage : sessionStorage;
    }

    private getRefreshToken(): string | null {
        if (typeof window === 'undefined') return null;
        // Check both storages (user might have logged in with different rememberMe settings)
        return localStorage.getItem('refreshToken') || sessionStorage.getItem('refreshToken');
    }

    setRefreshToken(token: string | null) {
        if (typeof window === 'undefined') return;
        if (token) {
            const storage = this.getStorage();
            if (storage) {
                storage.setItem('refreshToken', token);
            }
        } else {
            // Clear from both storages
            localStorage.removeItem('refreshToken');
            sessionStorage.removeItem('refreshToken');
        }
    }

    private async refreshTokens(): Promise<boolean> {
        const refreshToken = this.getRefreshToken();
        if (!refreshToken) return false;

        try {
            const response = await fetch(`${this.baseUrl}/auth/refresh`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken }),
            });

            if (!response.ok) {
                this.clearTokens();
                return false;
            }

            const data = await response.json();
            this.accessToken = data.accessToken;
            this.setRefreshToken(data.refreshToken);
            return true;
        } catch {
            this.clearTokens();
            return false;
        }
    }

    clearTokens() {
        this.accessToken = null;
        this.setRefreshToken(null);
        this.useLocalStorage = true; // Reset to default
    }

    async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
        const { skipAuth = false, ...fetchOptions } = options;

        const headers: HeadersInit = {
            'Content-Type': 'application/json',
            'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
            'Pragma': 'no-cache',
            'Expires': '0',
            ...fetchOptions.headers,
        };

        if (!skipAuth && this.accessToken) {
            (headers as Record<string, string>).Authorization = `Bearer ${this.accessToken}`;
        }

        const url = `${this.baseUrl}${endpoint}`;

        let response = await fetch(url, {
            ...fetchOptions,
            headers,
        });

        // Handle 401 - try to refresh token
        if (response.status === 401 && !skipAuth) {
            // Prevent multiple refresh requests
            if (!this.refreshPromise) {
                this.refreshPromise = this.refreshTokens();
            }

            const refreshed = await this.refreshPromise;
            this.refreshPromise = null;

            if (refreshed) {
                // Retry the original request with new token
                (headers as Record<string, string>).Authorization = `Bearer ${this.accessToken}`;
                response = await fetch(url, {
                    ...fetchOptions,
                    headers,
                });
            } else {
                // Redirect to login
                if (typeof window !== 'undefined') {
                    window.location.href = '/login';
                }
                throw new Error('Session expired');
            }
        }

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Request failed' }));
            throw new Error(error.message || error.title || 'Request failed');
        }

        // Handle 204 No Content
        if (response.status === 204) {
            return undefined as T;
        }

        return response.json();
    }

    async get<T>(endpoint: string, options?: RequestOptions): Promise<T> {
        return this.request<T>(endpoint, { ...options, method: 'GET' });
    }

    async post<T>(endpoint: string, data?: unknown, options?: RequestOptions): Promise<T> {
        return this.request<T>(endpoint, {
            ...options,
            method: 'POST',
            body: data ? JSON.stringify(data) : undefined,
        });
    }

    async put<T>(endpoint: string, data?: unknown, options?: RequestOptions): Promise<T> {
        return this.request<T>(endpoint, {
            ...options,
            method: 'PUT',
            body: data ? JSON.stringify(data) : undefined,
        });
    }

    async patch<T>(endpoint: string, data?: unknown, options?: RequestOptions): Promise<T> {
        return this.request<T>(endpoint, {
            ...options,
            method: 'PATCH',
            body: data ? JSON.stringify(data) : undefined,
        });
    }

    async delete<T>(endpoint: string, options?: RequestOptions): Promise<T> {
        return this.request<T>(endpoint, { ...options, method: 'DELETE' });
    }

    async upload<T>(endpoint: string, file: File, fieldName = 'arquivo'): Promise<T> {
        const formData = new FormData();
        formData.append(fieldName, file);

        const headers: HeadersInit = {};
        if (this.accessToken) {
            headers.Authorization = `Bearer ${this.accessToken}`;
        }

        const url = `${this.baseUrl}${endpoint}`;

        let response = await fetch(url, {
            method: 'POST',
            headers,
            body: formData,
        });

        // Handle 401 - try to refresh token
        if (response.status === 401) {
            // Prevent multiple refresh requests
            if (!this.refreshPromise) {
                this.refreshPromise = this.refreshTokens();
            }

            const refreshed = await this.refreshPromise;
            this.refreshPromise = null;

            if (refreshed) {
                // Retry the original request with new token
                headers.Authorization = `Bearer ${this.accessToken}`;
                response = await fetch(url, {
                    method: 'POST',
                    headers,
                    body: formData,
                });
            } else {
                // Redirect to login
                if (typeof window !== 'undefined') {
                    window.location.href = '/login';
                }
                throw new Error('Session expired');
            }
        }

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: 'Upload failed' }));
            throw new Error(error.message || 'Upload failed');
        }

        return response.json();
    }
}

export const apiClient = new ApiClient("/MyaccountApi/v1");
