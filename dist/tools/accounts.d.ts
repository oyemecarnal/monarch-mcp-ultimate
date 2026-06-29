export declare const ACCOUNT_TOOLS: ({
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            account_id: {
                type: string;
                description: string;
            };
            name: {
                type: string;
                description: string;
            };
            display_balance: {
                type: string;
                description: string;
            };
            include_in_net_worth: {
                type: string;
            };
            hide_from_list: {
                type: string;
            };
            hide_transactions_from_reports: {
                type: string;
            };
            type?: undefined;
            subtype?: undefined;
            balance?: undefined;
            is_asset?: undefined;
            account_ids?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            account_id: {
                type: string;
                description?: undefined;
            };
            name?: undefined;
            display_balance?: undefined;
            include_in_net_worth?: undefined;
            hide_from_list?: undefined;
            hide_transactions_from_reports?: undefined;
            type?: undefined;
            subtype?: undefined;
            balance?: undefined;
            is_asset?: undefined;
            account_ids?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            name: {
                type: string;
                description: string;
            };
            type: {
                type: string;
                description: string;
            };
            subtype: {
                type: string;
                description: string;
            };
            balance: {
                type: string;
                description: string;
            };
            is_asset: {
                type: string;
                description: string;
            };
            account_id?: undefined;
            display_balance?: undefined;
            include_in_net_worth?: undefined;
            hide_from_list?: undefined;
            hide_transactions_from_reports?: undefined;
            account_ids?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            account_ids: {
                type: string;
                items: {
                    type: string;
                };
                description: string;
            };
            account_id?: undefined;
            name?: undefined;
            display_balance?: undefined;
            include_in_net_worth?: undefined;
            hide_from_list?: undefined;
            hide_transactions_from_reports?: undefined;
            type?: undefined;
            subtype?: undefined;
            balance?: undefined;
            is_asset?: undefined;
        };
        required?: undefined;
    };
})[];
export declare function handleAccountTool(name: string, args: Record<string, any>): Promise<any>;
//# sourceMappingURL=accounts.d.ts.map