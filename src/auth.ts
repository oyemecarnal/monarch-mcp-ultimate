import { GraphQLClient } from 'graphql-request';
import axios from 'axios';

const BASE_URL = process.env.MONARCH_API_URL || 'https://api.monarch.com';

export interface AuthConfig {
  token?: string;
  sessionId?: string;
  csrfToken?: string;
}

export function buildHeaders(config: AuthConfig): Record<string, string> {
  const { token, sessionId, csrfToken } = config;

  if (token) {
    return { Authorization: `Token ${token}` };
  }

  if (sessionId && csrfToken) {
    return {
      Cookie: `session_id=${sessionId}; csrftoken=${csrfToken}`,
      'X-Csrftoken': csrfToken,
      'Client-Platform': 'web',
      'Monarch-Client': 'monarch-core-web-app-graphql',
      'Monarch-Client-Version': 'v1.0.3012',
      Origin: 'https://app.monarch.com',
      Referer: 'https://app.monarch.com/',
    };
  }

  throw new Error(
    'Authentication required. Set either MONARCH_TOKEN, or both MONARCH_SESSION_ID and MONARCH_CSRF_TOKEN.'
  );
}

export function createGraphQLClient(): GraphQLClient {
  const config: AuthConfig = {
    token: process.env.MONARCH_TOKEN,
    sessionId: process.env.MONARCH_SESSION_ID,
    csrfToken: process.env.MONARCH_CSRF_TOKEN,
  };

  const headers = buildHeaders(config);
  return new GraphQLClient(`${BASE_URL}/graphql`, { headers });
}

export async function login(
  username: string,
  password: string,
  mfaCode?: string
): Promise<{ token: string; user: any }> {
  const httpClient = axios.create({
    baseURL: BASE_URL,
    headers: { 'Content-Type': 'application/json' },
  });

  const response = await httpClient.post('/auth/login/', {
    username,
    password,
    totp: mfaCode,
    supports_mfa: true,
    trusted_device: false,
  });

  if (response.data.token) {
    return { token: response.data.token, user: response.data.user };
  }
  throw new Error('Login failed: no token returned');
}
