#!/usr/bin/env node

import 'dotenv/config';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

import { READ_TOOLS, handleReadTool } from './tools/read.js';
import { TRANSACTION_TOOLS, handleTransactionTool } from './tools/transactions.js';
import { CATEGORY_TOOLS, handleCategoryTool } from './tools/categories.js';
import { ACCOUNT_TOOLS, handleAccountTool } from './tools/accounts.js';
import { BUDGET_TOOLS, handleBudgetTool } from './tools/budgets.js';
import { RULE_TOOLS, handleRuleTool } from './tools/rules.js';
import { INTELLIGENCE_TOOLS, handleIntelligenceTool } from './tools/intelligence.js';

// Combine all tool definitions
const ALL_TOOLS = [
  ...READ_TOOLS,
  ...TRANSACTION_TOOLS,
  ...CATEGORY_TOOLS,
  ...ACCOUNT_TOOLS,
  ...BUDGET_TOOLS,
  ...RULE_TOOLS,
  ...INTELLIGENCE_TOOLS,
];

// Build a dispatch map: tool name → handler function
const READ_NAMES = new Set(READ_TOOLS.map(t => t.name));
const TXN_NAMES = new Set(TRANSACTION_TOOLS.map(t => t.name));
const CAT_NAMES = new Set(CATEGORY_TOOLS.map(t => t.name));
const ACC_NAMES = new Set(ACCOUNT_TOOLS.map(t => t.name));
const BDG_NAMES = new Set(BUDGET_TOOLS.map(t => t.name));
const RULE_NAMES = new Set(RULE_TOOLS.map(t => t.name));
const INT_NAMES = new Set(INTELLIGENCE_TOOLS.map(t => t.name));

async function dispatchTool(name: string, args: Record<string, any>): Promise<any> {
  if (READ_NAMES.has(name)) return handleReadTool(name, args);
  if (TXN_NAMES.has(name)) return handleTransactionTool(name, args);
  if (CAT_NAMES.has(name)) return handleCategoryTool(name, args);
  if (ACC_NAMES.has(name)) return handleAccountTool(name, args);
  if (BDG_NAMES.has(name)) return handleBudgetTool(name, args);
  if (RULE_NAMES.has(name)) return handleRuleTool(name, args);
  if (INT_NAMES.has(name)) return handleIntelligenceTool(name, args);
  return { success: false, error: `Unknown tool: ${name}` };
}

class MonarchMCPServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      { name: 'monarch-mcp-ultimate', version: '1.0.0' },
      { capabilities: { tools: {} } }
    );

    this.server.setRequestHandler(ListToolsRequestSchema, async () => ({
      tools: ALL_TOOLS,
    }));

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;
      try {
        const result = await dispatchTool(name, (args as Record<string, any>) || {});
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unknown error';
        return {
          content: [{ type: 'text', text: `Error: ${message}` }],
          isError: true,
        };
      }
    });
  }

  async run(): Promise<void> {
    const transport = new StdioServerTransport();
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
