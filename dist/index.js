#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const index_js_1 = require("@modelcontextprotocol/sdk/server/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const types_js_1 = require("@modelcontextprotocol/sdk/types.js");
const read_js_1 = require("./tools/read.js");
const transactions_js_1 = require("./tools/transactions.js");
const categories_js_1 = require("./tools/categories.js");
const accounts_js_1 = require("./tools/accounts.js");
const budgets_js_1 = require("./tools/budgets.js");
const rules_js_1 = require("./tools/rules.js");
const intelligence_js_1 = require("./tools/intelligence.js");
// Combine all tool definitions
const ALL_TOOLS = [
    ...read_js_1.READ_TOOLS,
    ...transactions_js_1.TRANSACTION_TOOLS,
    ...categories_js_1.CATEGORY_TOOLS,
    ...accounts_js_1.ACCOUNT_TOOLS,
    ...budgets_js_1.BUDGET_TOOLS,
    ...rules_js_1.RULE_TOOLS,
    ...intelligence_js_1.INTELLIGENCE_TOOLS,
];
// Build a dispatch map: tool name → handler function
const READ_NAMES = new Set(read_js_1.READ_TOOLS.map(t => t.name));
const TXN_NAMES = new Set(transactions_js_1.TRANSACTION_TOOLS.map(t => t.name));
const CAT_NAMES = new Set(categories_js_1.CATEGORY_TOOLS.map(t => t.name));
const ACC_NAMES = new Set(accounts_js_1.ACCOUNT_TOOLS.map(t => t.name));
const BDG_NAMES = new Set(budgets_js_1.BUDGET_TOOLS.map(t => t.name));
const RULE_NAMES = new Set(rules_js_1.RULE_TOOLS.map(t => t.name));
const INT_NAMES = new Set(intelligence_js_1.INTELLIGENCE_TOOLS.map(t => t.name));
async function dispatchTool(name, args) {
    if (READ_NAMES.has(name))
        return (0, read_js_1.handleReadTool)(name, args);
    if (TXN_NAMES.has(name))
        return (0, transactions_js_1.handleTransactionTool)(name, args);
    if (CAT_NAMES.has(name))
        return (0, categories_js_1.handleCategoryTool)(name, args);
    if (ACC_NAMES.has(name))
        return (0, accounts_js_1.handleAccountTool)(name, args);
    if (BDG_NAMES.has(name))
        return (0, budgets_js_1.handleBudgetTool)(name, args);
    if (RULE_NAMES.has(name))
        return (0, rules_js_1.handleRuleTool)(name, args);
    if (INT_NAMES.has(name))
        return (0, intelligence_js_1.handleIntelligenceTool)(name, args);
    return { success: false, error: `Unknown tool: ${name}` };
}
class MonarchMCPServer {
    constructor() {
        this.server = new index_js_1.Server({ name: 'monarch-mcp-ultimate', version: '1.0.0' }, { capabilities: { tools: {} } });
        this.server.setRequestHandler(types_js_1.ListToolsRequestSchema, async () => ({
            tools: ALL_TOOLS,
        }));
        this.server.setRequestHandler(types_js_1.CallToolRequestSchema, async (request) => {
            const { name, arguments: args } = request.params;
            try {
                const result = await dispatchTool(name, args || {});
                return {
                    content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
                };
            }
            catch (error) {
                const message = error instanceof Error ? error.message : 'Unknown error';
                return {
                    content: [{ type: 'text', text: `Error: ${message}` }],
                    isError: true,
                };
            }
        });
    }
    async run() {
        const transport = new stdio_js_1.StdioServerTransport();
        await this.server.connect(transport);
        console.error(`monarch-mcp-ultimate running (${ALL_TOOLS.length} tools)`);
        process.on('SIGINT', async () => {
            await this.server.close();
            process.exit(0);
        });
        process.on('SIGTERM', async () => {
            await this.server.close();
            process.exit(0);
        });
    }
}
new MonarchMCPServer().run().catch(e => {
    console.error('Failed to start server:', e);
    process.exit(1);
});
//# sourceMappingURL=index.js.map