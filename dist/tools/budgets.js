"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.BUDGET_TOOLS = void 0;
exports.handleBudgetTool = handleBudgetTool;
const api = __importStar(require("../api.js"));
function ok(data) { return { success: true, data }; }
function err(tool, e) {
    return { success: false, tool, error: e instanceof Error ? e.message : String(e) };
}
exports.BUDGET_TOOLS = [
    {
        name: 'set_budget_amount',
        description: 'Set the monthly budget amount for a category or category group.',
        inputSchema: {
            type: 'object',
            properties: {
                amount: { type: 'number', description: 'Budget amount (positive number)' },
                category_id: { type: 'string', description: 'Category ID to budget (use get_categories)' },
                category_group_id: { type: 'string', description: 'Category group ID to budget at group level' },
                start_date: { type: 'string', description: 'Month start date YYYY-MM-DD (defaults to current month)' },
                apply_to_future: { type: 'boolean', description: 'Apply this amount to all future months too' },
            },
            required: ['amount'],
        },
    },
];
async function handleBudgetTool(name, args) {
    try {
        switch (name) {
            case 'set_budget_amount': {
                const data = await api.setBudgetAmount({
                    amount: args.amount,
                    categoryId: args.category_id,
                    categoryGroupId: args.category_group_id,
                    startDate: args.start_date,
                    applyToFuture: args.apply_to_future,
                });
                return ok(data.updateOrCreateBudgetItem?.budgetItem);
            }
            default:
                return err(name, `Unknown tool: ${name}`);
        }
    }
    catch (e) {
        return err(name, e);
    }
}
//# sourceMappingURL=budgets.js.map