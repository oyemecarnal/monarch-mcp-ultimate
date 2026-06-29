import { GraphQLClient } from 'graphql-request';
export interface AuthConfig {
    token?: string;
    sessionId?: string;
    csrfToken?: string;
}
export declare function buildHeaders(config: AuthConfig): Record<string, string>;
export declare function createGraphQLClient(): GraphQLClient;
export declare function login(username: string, password: string, mfaCode?: string): Promise<{
    token: string;
    user: any;
}>;
//# sourceMappingURL=auth.d.ts.map