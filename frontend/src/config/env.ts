interface FrontendEnv {
  apiBaseUrl: string;
}

const rawApiBaseUrl = import.meta.env.VITE_API_BASE_URL;

export const env: FrontendEnv = {
  apiBaseUrl:
    typeof rawApiBaseUrl === 'string' && rawApiBaseUrl.trim().length > 0
      ? rawApiBaseUrl.replace(/\/+$/, '')
      : '/api/v1',
};
