export declare const BUDGET_TOOLS: {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            amount: {
                type: string;
                description: string;
            };
            category_id: {
                type: string;
                description: string;
            };
            category_group_id: {
                type: string;
                description: string;
            };
            start_date: {
                type: string;
                description: string;
            };
            apply_to_future: {
                type: string;
                description: string;
            };
        };
        required: string[];
    };
}[];
export declare function handleBudgetTool(name: string, args: Record<string, any>): Promise<any>;
//# sourceMappingURL=budgets.d.ts.map