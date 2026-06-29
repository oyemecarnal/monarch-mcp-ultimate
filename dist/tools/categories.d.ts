export declare const CATEGORY_TOOLS: ({
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            group_id: {
                type: string;
                description: string;
            };
            name: {
                type: string;
                description: string;
            };
            icon: {
                type: string;
                description: string;
            };
            rollover_enabled: {
                type: string;
                description: string;
            };
            category_id?: undefined;
            move_to_category_id?: undefined;
            color?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            category_id: {
                type: string;
                description: string;
            };
            move_to_category_id: {
                type: string;
                description: string;
            };
            group_id?: undefined;
            name?: undefined;
            icon?: undefined;
            rollover_enabled?: undefined;
            color?: undefined;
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
            color: {
                type: string;
                description: string;
            };
            group_id?: undefined;
            icon?: undefined;
            rollover_enabled?: undefined;
            category_id?: undefined;
            move_to_category_id?: undefined;
        };
        required: string[];
    };
})[];
export declare function handleCategoryTool(name: string, args: Record<string, any>): Promise<any>;
//# sourceMappingURL=categories.d.ts.map