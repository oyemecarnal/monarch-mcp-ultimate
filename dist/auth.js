"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildHeaders = buildHeaders;
exports.createGraphQLClient = createGraphQLClient;
exports.login = login;
const graphql_request_1 = require("graphql-request");
const axios_1 = __importDefault(require("axios"));
const BASE_URL = process.env.MONARCH_API_URL || 'https://api.monarch.com';
function buildHeaders(config) {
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
    throw new Error('Authentication required. Set either MONARCH_TOKEN, or both MONARCH_SESSION_ID and MONARCH_CSRF_TOKEN.');
}
function createGraphQLClient() {
    const config = {
        token: process.env.MONARCH_TOKEN,
        sessionId: process.env.MONARCH_SESSION_ID,
        csrfToken: process.env.MONARCH_CSRF_TOKEN,
    };
    const headers = buildHeaders(config);
    return new graphql_request_1.GraphQLClient(`${BASE_URL}/graphql`, { headers });
}
async function login(username, password, mfaCode) {
    const httpClient = axios_1.default.create({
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
//# sourceMappingURL=auth.js.map