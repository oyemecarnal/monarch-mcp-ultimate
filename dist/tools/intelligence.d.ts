/**
 * Intelligence tools — ported from randallt21/monarch/rules.py and maintain.py.
 * No external dependencies needed; pure analysis of transaction history.
 */
export declare const INTELLIGENCE_TOOLS: ({
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            lookback_days: {
                type: string;
                description: string;
            };
            min_transactions: {
                type: string;
                description: string;
            };
            min_confidence: {
                type: string;
                description: string;
            };
            exclude_existing_rules: {
                type: string;
                description: string;
            };
            lookback_months?: undefined;
            history_days?: undefined;
            min_history?: undefined;
        };
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            lookback_months: {
                type: string;
                description: string;
            };
            lookback_days?: undefined;
            min_transactions?: undefined;
            min_confidence?: undefined;
            exclude_existing_rules?: undefined;
            history_days?: undefined;
            min_history?: undefined;
        };
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            lookback_days: {
                type: string;
                description: string;
            };
            history_days: {
                type: string;
                description: string;
            };
            min_history: {
                type: string;
                description: string;
            };
            min_confidence: {
                type: string;
                description: string;
            };
            min_transactions?: undefined;
            exclude_existing_rules?: undefined;
            lookback_months?: undefined;
        };
    };
})[];
export declare function handleIntelligenceTool(name: string, args: Record<string, any>): Promise<any>;
//# sourceMappingURL=intelligence.d.ts.map