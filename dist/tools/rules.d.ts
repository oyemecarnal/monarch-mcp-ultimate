export declare const RULE_TOOLS: ({
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            merchant_criteria_operator: {
                type: string;
                enum: string[];
                description: string;
            };
            merchant_criteria_value: {
                type: string;
                description: string;
            };
            merchant_criteria_values: {
                type: string;
                items: {
                    type: string;
                };
                description: string;
            };
            amount_operator: {
                type: string;
                description: string;
            };
            amount_value: {
                type: string;
                description: string;
            };
            amount_is_expense: {
                type: string;
                description: string;
            };
            set_category_id: {
                type: string;
                description: string;
            };
            set_merchant_name: {
                type: string;
                description: string;
            };
            add_tag_ids: {
                type: string;
                items: {
                    type: string;
                };
                description: string;
            };
            hide_from_reports: {
                type: string;
                description: string;
            };
            review_status: {
                type: string;
                description: string;
            };
            account_ids: {
                type: string;
                items: {
                    type: string;
                };
                description: string;
            };
            apply_to_existing: {
                type: string;
                description: string;
            };
            rule_id?: undefined;
            merchant_id?: undefined;
            name?: undefined;
            is_recurring?: undefined;
            frequency?: undefined;
            base_date?: undefined;
            amount?: undefined;
            is_active?: undefined;
        };
        required?: undefined;
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            rule_id: {
                type: string;
                description: string;
            };
            merchant_criteria_operator: {
                type: string;
                enum: string[];
                description?: undefined;
            };
            merchant_criteria_value: {
                type: string;
                description?: undefined;
            };
            merchant_criteria_values: {
                type: string;
                items: {
                    type: string;
                };
                description?: undefined;
            };
            amount_operator: {
                type: string;
                description?: undefined;
            };
            amount_value: {
                type: string;
                description?: undefined;
            };
            amount_is_expense: {
                type: string;
                description?: undefined;
            };
            set_category_id: {
                type: string;
                description?: undefined;
            };
            set_merchant_name: {
                type: string;
                description?: undefined;
            };
            add_tag_ids: {
                type: string;
                items: {
                    type: string;
                };
                description?: undefined;
            };
            hide_from_reports: {
                type: string;
                description?: undefined;
            };
            review_status: {
                type: string;
                description?: undefined;
            };
            account_ids: {
                type: string;
                items: {
                    type: string;
                };
                description?: undefined;
            };
            apply_to_existing: {
                type: string;
                description?: undefined;
            };
            merchant_id?: undefined;
            name?: undefined;
            is_recurring?: undefined;
            frequency?: undefined;
            base_date?: undefined;
            amount?: undefined;
            is_active?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            rule_id: {
                type: string;
                description: string;
            };
            merchant_criteria_operator?: undefined;
            merchant_criteria_value?: undefined;
            merchant_criteria_values?: undefined;
            amount_operator?: undefined;
            amount_value?: undefined;
            amount_is_expense?: undefined;
            set_category_id?: undefined;
            set_merchant_name?: undefined;
            add_tag_ids?: undefined;
            hide_from_reports?: undefined;
            review_status?: undefined;
            account_ids?: undefined;
            apply_to_existing?: undefined;
            merchant_id?: undefined;
            name?: undefined;
            is_recurring?: undefined;
            frequency?: undefined;
            base_date?: undefined;
            amount?: undefined;
            is_active?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            merchant_id: {
                type: string;
                description: string;
            };
            name: {
                type: string;
                description: string;
            };
            is_recurring: {
                type: string;
                description: string;
            };
            frequency: {
                type: string;
                description: string;
            };
            base_date: {
                type: string;
                description: string;
            };
            amount: {
                type: string;
                description: string;
            };
            is_active: {
                type: string;
                description: string;
            };
            merchant_criteria_operator?: undefined;
            merchant_criteria_value?: undefined;
            merchant_criteria_values?: undefined;
            amount_operator?: undefined;
            amount_value?: undefined;
            amount_is_expense?: undefined;
            set_category_id?: undefined;
            set_merchant_name?: undefined;
            add_tag_ids?: undefined;
            hide_from_reports?: undefined;
            review_status?: undefined;
            account_ids?: undefined;
            apply_to_existing?: undefined;
            rule_id?: undefined;
        };
        required: string[];
    };
} | {
    name: string;
    description: string;
    inputSchema: {
        type: string;
        properties: {
            merchant_id: {
                type: string;
                description?: undefined;
            };
            merchant_criteria_operator?: undefined;
            merchant_criteria_value?: undefined;
            merchant_criteria_values?: undefined;
            amount_operator?: undefined;
            amount_value?: undefined;
            amount_is_expense?: undefined;
            set_category_id?: undefined;
            set_merchant_name?: undefined;
            add_tag_ids?: undefined;
            hide_from_reports?: undefined;
            review_status?: undefined;
            account_ids?: undefined;
            apply_to_existing?: undefined;
            rule_id?: undefined;
            name?: undefined;
            is_recurring?: undefined;
            frequency?: undefined;
            base_date?: undefined;
            amount?: undefined;
            is_active?: undefined;
        };
        required: string[];
    };
})[];
export declare function handleRuleTool(name: string, args: Record<string, any>): Promise<any>;
//# sourceMappingURL=rules.d.ts.map