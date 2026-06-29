export declare const READ_TOOLS: ({
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            verbosity: {
                type: string;
                enum: string[];
                description: string;
            };
            account_id?: undefined;
            start_date?: undefined;
            end_date?: undefined;
            limit?: undefined;
            offset?: undefined;
            category_id?: undefined;
            tag_ids?: undefined;
            verbose?: undefined;
            query?: undefined;
            month?: undefined;
        };
        required?: undefined;
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            account_id: {
                type: string;
                description: string;
            };
            verbosity?: undefined;
            start_date?: undefined;
            end_date?: undefined;
            limit?: undefined;
            offset?: undefined;
            category_id?: undefined;
            tag_ids?: undefined;
            verbose?: undefined;
            query?: undefined;
            month?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            start_date: {
                type: string;
                description: string;
            };
            end_date: {
                type: string;
                description: string;
            };
            limit: {
                type: string;
                description: string;
            };
            offset: {
                type: string;
                description: string;
            };
            account_id: {
                type: string;
                description: string;
            };
            category_id: {
                type: string;
                description: string;
            };
            tag_ids: {
                type: string;
                description: string;
            };
            verbose: {
                type: string;
                description: string;
            };
            verbosity?: undefined;
            query?: undefined;
            month?: undefined;
        };
        required?: undefined;
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            start_date: {
                type: string;
                description?: undefined;
            };
            end_date: {
                type: string;
                description?: undefined;
            };
            limit: {
                type: string;
                description?: undefined;
            };
            verbose: {
                type: string;
                description?: undefined;
            };
            verbosity?: undefined;
            account_id?: undefined;
            offset?: undefined;
            category_id?: undefined;
            tag_ids?: undefined;
            query?: undefined;
            month?: undefined;
        };
        required?: undefined;
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            query: {
                type: string;
                description: string;
            };
            start_date: {
                type: string;
                description?: undefined;
            };
            end_date: {
                type: string;
                description?: undefined;
            };
            limit: {
                type: string;
                description?: undefined;
            };
            verbose: {
                type: string;
                description?: undefined;
            };
            verbosity?: undefined;
            account_id?: undefined;
            offset?: undefined;
            category_id?: undefined;
            tag_ids?: undefined;
            month?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            start_date: {
                type: string;
                description: string;
            };
            end_date: {
                type: string;
                description: string;
            };
            verbosity?: undefined;
            account_id?: undefined;
            limit?: undefined;
            offset?: undefined;
            category_id?: undefined;
            tag_ids?: undefined;
            verbose?: undefined;
            query?: undefined;
            month?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            start_date: {
                type: string;
                description?: undefined;
            };
            end_date: {
                type: string;
                description?: undefined;
            };
            verbosity?: undefined;
            account_id?: undefined;
            limit?: undefined;
            offset?: undefined;
            category_id?: undefined;
            tag_ids?: undefined;
            verbose?: undefined;
            query?: undefined;
            month?: undefined;
        };
        required?: undefined;
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            verbosity?: undefined;
            account_id?: undefined;
            start_date?: undefined;
            end_date?: undefined;
            limit?: undefined;
            offset?: undefined;
            category_id?: undefined;
            tag_ids?: undefined;
            verbose?: undefined;
            query?: undefined;
            month?: undefined;
        };
        required?: undefined;
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            start_date: {
                type: string;
                description: string;
            };
            end_date: {
                type: string;
                description: string;
            };
            verbosity?: undefined;
            account_id?: undefined;
            limit?: undefined;
            offset?: undefined;
            category_id?: undefined;
            tag_ids?: undefined;
            verbose?: undefined;
            query?: undefined;
            month?: undefined;
        };
        required?: undefined;
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            month: {
                type: string;
                description: string;
            };
            verbosity?: undefined;
            account_id?: undefined;
            start_date?: undefined;
            end_date?: undefined;
            limit?: undefined;
            offset?: undefined;
            category_id?: undefined;
            tag_ids?: undefined;
            verbose?: undefined;
            query?: undefined;
        };
        required?: undefined;
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            start_date: {
                type: string;
                description?: undefined;
            };
            end_date: {
                type: string;
                description?: undefined;
            };
            verbosity?: undefined;
            account_id?: undefined;
            limit?: undefined;
            offset?: undefined;
            category_id?: undefined;
            tag_ids?: undefined;
            verbose?: undefined;
            query?: undefined;
            month?: undefined;
        };
        required: string[];
    };
})[];
export declare function handleReadTool(name: string, args: Record<string, any>): Promise<any>;
//# sourceMappingURL=read.d.ts.map