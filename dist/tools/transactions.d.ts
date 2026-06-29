export declare const TRANSACTION_TOOLS: ({
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            transaction_id: {
                type: string;
                description: string;
            };
            category_id: {
                type: string;
                description: string;
            };
            merchant_name: {
                type: string;
                description: string;
            };
            amount: {
                type: string;
                description: string;
            };
            date: {
                type: string;
                description: string;
            };
            notes: {
                type: string;
                description: string;
            };
            hide_from_reports: {
                type: string;
                description: string;
            };
            needs_review: {
                type: string;
                description: string;
            };
            goal_id: {
                type: string;
                description: string;
            };
            transaction_ids?: undefined;
            account_id?: undefined;
            update_balance?: undefined;
            tag_ids?: undefined;
            splits?: undefined;
            updates?: undefined;
            dry_run?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            transaction_id: {
                type: string;
                description: string;
            };
            transaction_ids: {
                type: string;
                items: {
                    type: string;
                };
                description: string;
            };
            category_id?: undefined;
            merchant_name?: undefined;
            amount?: undefined;
            date?: undefined;
            notes?: undefined;
            hide_from_reports?: undefined;
            needs_review?: undefined;
            goal_id?: undefined;
            account_id?: undefined;
            update_balance?: undefined;
            tag_ids?: undefined;
            splits?: undefined;
            updates?: undefined;
            dry_run?: undefined;
        };
        required?: undefined;
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            date: {
                type: string;
                description: string;
            };
            account_id: {
                type: string;
                description: string;
            };
            amount: {
                type: string;
                description: string;
            };
            merchant_name: {
                type: string;
                description: string;
            };
            category_id: {
                type: string;
                description: string;
            };
            notes: {
                type: string;
                description?: undefined;
            };
            update_balance: {
                type: string;
                description: string;
            };
            transaction_id?: undefined;
            hide_from_reports?: undefined;
            needs_review?: undefined;
            goal_id?: undefined;
            transaction_ids?: undefined;
            tag_ids?: undefined;
            splits?: undefined;
            updates?: undefined;
            dry_run?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            transaction_id: {
                type: string;
                description?: undefined;
            };
            category_id?: undefined;
            merchant_name?: undefined;
            amount?: undefined;
            date?: undefined;
            notes?: undefined;
            hide_from_reports?: undefined;
            needs_review?: undefined;
            goal_id?: undefined;
            transaction_ids?: undefined;
            account_id?: undefined;
            update_balance?: undefined;
            tag_ids?: undefined;
            splits?: undefined;
            updates?: undefined;
            dry_run?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            transaction_id: {
                type: string;
                description?: undefined;
            };
            tag_ids: {
                type: string;
                items: {
                    type: string;
                };
                description: string;
            };
            category_id?: undefined;
            merchant_name?: undefined;
            amount?: undefined;
            date?: undefined;
            notes?: undefined;
            hide_from_reports?: undefined;
            needs_review?: undefined;
            goal_id?: undefined;
            transaction_ids?: undefined;
            account_id?: undefined;
            update_balance?: undefined;
            splits?: undefined;
            updates?: undefined;
            dry_run?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            transaction_id: {
                type: string;
                description?: undefined;
            };
            splits: {
                type: string;
                items: {
                    type: string;
                    properties: {
                        amount: {
                            type: string;
                            description: string;
                        };
                        merchant_name: {
                            type: string;
                            description: string;
                        };
                        category_id: {
                            type: string;
                            description: string;
                        };
                        notes: {
                            type: string;
                        };
                    };
                    required: string[];
                };
            };
            category_id?: undefined;
            merchant_name?: undefined;
            amount?: undefined;
            date?: undefined;
            notes?: undefined;
            hide_from_reports?: undefined;
            needs_review?: undefined;
            goal_id?: undefined;
            transaction_ids?: undefined;
            account_id?: undefined;
            update_balance?: undefined;
            tag_ids?: undefined;
            updates?: undefined;
            dry_run?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            updates: {
                type: string;
                description: string;
                items: {
                    type: string;
                    properties: {
                        transaction_id: {
                            type: string;
                        };
                        category_id: {
                            type: string;
                        };
                        merchant_name: {
                            type: string;
                        };
                        notes: {
                            type: string;
                        };
                        hide_from_reports: {
                            type: string;
                        };
                        needs_review: {
                            type: string;
                        };
                    };
                    required: string[];
                };
            };
            dry_run: {
                type: string;
                description: string;
            };
            transaction_id?: undefined;
            category_id?: undefined;
            merchant_name?: undefined;
            amount?: undefined;
            date?: undefined;
            notes?: undefined;
            hide_from_reports?: undefined;
            needs_review?: undefined;
            goal_id?: undefined;
            transaction_ids?: undefined;
            account_id?: undefined;
            update_balance?: undefined;
            tag_ids?: undefined;
            splits?: undefined;
        };
        required: string[];
    };
})[];
export declare function handleTransactionTool(name: string, args: Record<string, any>): Promise<any>;
//# sourceMappingURL=transactions.d.ts.map