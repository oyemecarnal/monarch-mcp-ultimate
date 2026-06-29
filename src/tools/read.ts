import * as api from '../api.js';
import { parseFlexibleDate } from '../utils/dates.js';
import { formatTransactionsCompact } from '../utils/format.js';

// Helper to build a tool result object
function ok(data: any) { return { success: true, data }; }
function err(tool: string, e: unknown) {
  return { success: false, tool, error: e instanceof Error ? e.message : String(e) };
}

export const READ_TOOLS = [
  {
    name: 'get_accounts',
    description: 'Get all accounts. verbosity: "compact" returns id/name/balance/type; "full" returns all fields.',
    inputSchema: {
      type: 'object',
      properties: {
        verbosity: { type: 'string', enum: ['compact', 'full'], description: 'compact (default) or full' },
      },
    },
  },
  {
    name: 'get_account_balance',
    description: 'Get current balance for a specific account by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        account_id: { type: 'string', description: 'Account ID' },
      },
      required: ['account_id'],
    },
  },
  {
    name: 'get_transactions',
    description: 'Get transactions. Supports natural language dates (today, last month, 30 days ago, etc.). Returns compact format by default.',
    inputSchema: {
      type: 'object',
      properties: {
        start_date: { type: 'string', description: 'Start date — natural language or YYYY-MM-DD' },
        end_date: { type: 'string', description: 'End date — natural language or YYYY-MM-DD' },
        limit: { type: 'number', description: 'Max results (default 100)' },
        offset: { type: 'number', description: 'Pagination offset (default 0)' },
        account_id: { type: 'string', description: 'Filter by account ID' },
        category_id: { type: 'string', description: 'Filter by category ID' },
        tag_ids: { type: 'string', description: 'Comma-separated tag IDs' },
        verbose: { type: 'boolean', description: 'Return full transaction payload (default false)' },
      },
    },
  },
  {
    name: 'get_transactions_needing_review',
    description: 'Get all transactions that need review. Returns compact format by default.',
    inputSchema: {
      type: 'object',
      properties: {
        start_date: { type: 'string' },
        end_date: { type: 'string' },
        limit: { type: 'number' },
        verbose: { type: 'boolean' },
      },
    },
  },
  {
    name: 'search_transactions',
    description: 'Search transactions by keyword/merchant name with optional date range.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search term' },
        start_date: { type: 'string' },
        end_date: { type: 'string' },
        limit: { type: 'number' },
        verbose: { type: 'boolean' },
      },
      required: ['query'],
    },
  },
  {
    name: 'get_spending_by_category',
    description: 'Get spending broken down by category for a date range.',
    inputSchema: {
      type: 'object',
      properties: {
        start_date: { type: 'string', description: 'Natural language or YYYY-MM-DD' },
        end_date: { type: 'string', description: 'Natural language or YYYY-MM-DD' },
      },
      required: ['start_date', 'end_date'],
    },
  },
  {
    name: 'get_spending_summary',
    description: 'Multi-axis spending analysis: by category, category group, and merchant, with overall income/expense/savings.',
    inputSchema: {
      type: 'object',
      properties: {
        start_date: { type: 'string' },
        end_date: { type: 'string' },
      },
    },
  },
  {
    name: 'get_complete_financial_overview',
    description: 'Comprehensive financial overview: accounts, net worth, cashflow, budgets, and recurring transactions in one call.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'get_budget_summary',
    description: 'Get budget planned vs actual amounts by category.',
    inputSchema: {
      type: 'object',
      properties: {
        start_date: { type: 'string', description: 'YYYY-MM-DD (defaults to first of current month)' },
        end_date: { type: 'string', description: 'YYYY-MM-DD (defaults to last of current month)' },
      },
    },
  },
  {
    name: 'get_cashflow',
    description: 'Get income and expense cashflow summary for a date range.',
    inputSchema: {
      type: 'object',
      properties: {
        start_date: { type: 'string', description: 'Natural language or YYYY-MM-DD' },
        end_date: { type: 'string', description: 'Natural language or YYYY-MM-DD' },
      },
      required: ['start_date', 'end_date'],
    },
  },
  {
    name: 'get_net_worth',
    description: 'Get current net worth: total assets minus liabilities.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'get_monthly_summary',
    description: 'Get income, expenses, and savings for a specific month.',
    inputSchema: {
      type: 'object',
      properties: {
        month: { type: 'string', description: 'YYYY-MM (defaults to current month)' },
      },
    },
  },
  {
    name: 'get_categories',
    description: 'Get all categories and category groups.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'get_account_snapshots',
    description: 'Get historical account balance snapshots for a date range.',
    inputSchema: {
      type: 'object',
      properties: {
        start_date: { type: 'string' },
        end_date: { type: 'string' },
      },
      required: ['start_date', 'end_date'],
    },
  },
  {
    name: 'get_portfolio',
    description: 'Get investment portfolio holdings and performance.',
    inputSchema: {
      type: 'object',
      properties: {
        start_date: { type: 'string' },
        end_date: { type: 'string' },
      },
    },
  },
  {
    name: 'get_tags',
    description: 'Get all transaction tags.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'get_recurring_transactions',
    description: 'Get recurring transaction streams (subscriptions, bills, income).',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'get_transaction_rules',
    description: 'Get all transaction auto-categorization rules with criteria and actions.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'get_goals',
    description: 'Get savings goals.',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'get_institutions',
    description: 'Get connected financial institutions and credential status.',
    inputSchema: { type: 'object', properties: {} },
  },
];

function parseDateOrDefault(val: string | undefined, fallback: string): string {
  return val ? parseFlexibleDate(val) : fallback;
}

function currentMonthRange(): { start: string; end: string } {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const last = new Date(y, m, 0).getDate();
  return {
    start: `${y}-${String(m).padStart(2, '0')}-01`,
    end: `${y}-${String(m).padStart(2, '0')}-${String(last).padStart(2, '0')}`,
  };
}

export async function handleReadTool(name: string, args: Record<string, any>): Promise<any> {
  try {
    switch (name) {
      case 'get_accounts': {
        const data: any = await api.getAccounts();
        const accounts = data.accounts || [];
        if (args.verbosity === 'full') return ok(accounts);
        return ok(accounts.map((a: any) => ({
          id: a.id,
          name: a.displayName,
          balance: a.currentBalance,
          type: a.type?.group,
          subtype: a.type?.name,
          institution: a.institution?.name,
          includeInNetWorth: a.includeInNetWorth,
          isHidden: a.isHidden,
          isManual: a.isManual,
        })));
      }

      case 'get_account_balance': {
        const data: any = await api.getAccountBalance(args.account_id);
        return ok(data.account);
      }

      case 'get_transactions': {
        const startDate = args.start_date ? parseFlexibleDate(args.start_date) : undefined;
        const endDate = args.end_date ? parseFlexibleDate(args.end_date) : undefined;
        const tagIds = args.tag_ids ? args.tag_ids.split(',').map((t: string) => t.trim()) : undefined;

        const data: any = await api.getTransactions({
          limit: args.limit || 100,
          offset: args.offset || 0,
          startDate,
          endDate,
          accountIds: args.account_id ? [args.account_id] : undefined,
          categoryIds: args.category_id ? [args.category_id] : undefined,
          tagIds,
        });
        const results = data.allTransactions?.results || [];
        const totalCount = data.allTransactions?.totalCount || 0;
        return ok({
          totalCount,
          offset: args.offset || 0,
          transactions: args.verbose ? results : formatTransactionsCompact(results),
        });
      }

      case 'get_transactions_needing_review': {
        const startDate = args.start_date ? parseFlexibleDate(args.start_date) : undefined;
        const endDate = args.end_date ? parseFlexibleDate(args.end_date) : undefined;
        const data: any = await api.getTransactions({
          limit: args.limit || 200,
          offset: 0,
          startDate,
          endDate,
          needsReview: true,
        });
        const results = data.allTransactions?.results || [];
        return ok({
          count: results.length,
          transactions: args.verbose ? results : formatTransactionsCompact(results),
        });
      }

      case 'search_transactions': {
        const startDate = args.start_date ? parseFlexibleDate(args.start_date) : undefined;
        const endDate = args.end_date ? parseFlexibleDate(args.end_date) : undefined;
        const data: any = await api.getTransactions({
          limit: args.limit || 100,
          offset: 0,
          startDate,
          endDate,
          searchQuery: args.query,
        });
        const results = data.allTransactions?.results || [];
        return ok({
          totalCount: data.allTransactions?.totalCount || 0,
          transactions: args.verbose ? results : formatTransactionsCompact(results),
        });
      }

      case 'get_spending_by_category': {
        const startDate = parseFlexibleDate(args.start_date);
        const endDate = parseFlexibleDate(args.end_date);
        const data: any = await api.getSpendingByCategory(startDate, endDate);
        const items = (data.summary || []).map((item: any) => ({
          category: item.groupBy?.category?.name,
          categoryId: item.groupBy?.category?.id,
          icon: item.groupBy?.category?.icon,
          groupType: item.groupBy?.category?.group?.type,
          total: item.summary?.sum || 0,
        }));
        items.sort((a: any, b: any) => Math.abs(b.total) - Math.abs(a.total));
        return ok({ startDate, endDate, categories: items });
      }

      case 'get_spending_summary': {
        const startDate = args.start_date ? parseFlexibleDate(args.start_date) : undefined;
        const endDate = args.end_date ? parseFlexibleDate(args.end_date) : undefined;
        const data: any = await api.getSpendingSummary(startDate, endDate);

        const byCategory = (data.byCategory || []).map((item: any) => ({
          category: item.groupBy?.category?.name,
          categoryId: item.groupBy?.category?.id,
          sum: item.summary?.sum || 0,
        })).sort((a: any, b: any) => Math.abs(b.sum) - Math.abs(a.sum));

        const byCategoryGroup = (data.byCategoryGroup || []).map((item: any) => ({
          group: item.groupBy?.categoryGroup?.name,
          groupId: item.groupBy?.categoryGroup?.id,
          type: item.groupBy?.categoryGroup?.type,
          sum: item.summary?.sum || 0,
        })).sort((a: any, b: any) => Math.abs(b.sum) - Math.abs(a.sum));

        const byMerchant = (data.byMerchant || []).map((item: any) => ({
          merchant: item.groupBy?.merchant?.name,
          merchantId: item.groupBy?.merchant?.id,
          income: item.summary?.sumIncome || 0,
          expense: item.summary?.sumExpense || 0,
        })).sort((a: any, b: any) => Math.abs(b.expense) - Math.abs(a.expense));

        const summaryItems = data.summary || [];
        const overall = summaryItems[0]?.summary || {};

        return ok({
          period: { startDate, endDate },
          totalIncome: overall.sumIncome || 0,
          totalExpenses: overall.sumExpense || 0,
          savings: overall.savings || 0,
          savingsRate: overall.savingsRate || 0,
          byCategory,
          byCategoryGroup,
          byMerchant,
        });
      }

      case 'get_complete_financial_overview': {
        const range = currentMonthRange();
        const [accountsData, netWorthData, cashflowData, budgetData, recurringData] = await Promise.all([
          api.getAccounts(),
          api.getNetWorth(),
          api.getCashflow(range.start, range.end),
          api.getBudgetSummary(range.start, range.end),
          api.getRecurringTransactions(),
        ]);

        const accounts: any = accountsData;
        const nw: any = netWorthData;
        const cf: any = cashflowData;
        const budget: any = budgetData;
        const recurring: any = recurringData;

        const topBudgets = (budget.budgetData?.monthlyAmountsByCategory || [])
          .map((b: any) => {
            const ma = b.monthlyAmounts?.find((m: any) => m.month === range.start.substring(0, 7));
            return {
              category: b.category?.name,
              planned: ma?.plannedAmount || 0,
              actual: ma?.actualAmount || 0,
            };
          })
          .filter((b: any) => b.planned > 0)
          .sort((a: any, b: any) => Math.abs(b.actual) - Math.abs(a.actual))
          .slice(0, 15);

        return ok({
          asOf: new Date().toISOString().split('T')[0],
          netWorth: nw.netWorthSummary,
          cashflow: cf.summary,
          accountCount: (accounts.accounts || []).length,
          topBudgets,
          recurringCount: (recurring.recurringTransactionItems || []).length,
        });
      }

      case 'get_budget_summary': {
        const range = currentMonthRange();
        const startDate = args.start_date || range.start;
        const endDate = args.end_date || range.end;
        const data: any = await api.getBudgetSummary(startDate, endDate);
        const month = startDate.substring(0, 7);
        const items = (data.budgetData?.monthlyAmountsByCategory || [])
          .map((b: any) => {
            const ma = b.monthlyAmounts?.find((m: any) => m.month === month);
            return {
              category: b.category?.name,
              categoryId: b.category?.id,
              planned: ma?.plannedAmount || 0,
              actual: ma?.actualAmount || 0,
              remaining: (ma?.plannedAmount || 0) - (ma?.actualAmount || 0),
            };
          })
          .filter((b: any) => b.planned !== 0 || b.actual !== 0);
        return ok({ month, budgetSystem: data.budgetSystem, items });
      }

      case 'get_cashflow': {
        const startDate = parseFlexibleDate(args.start_date);
        const endDate = parseFlexibleDate(args.end_date);
        const data: any = await api.getCashflow(startDate, endDate);
        return ok({ startDate, endDate, ...data.summary });
      }

      case 'get_net_worth': {
        const data: any = await api.getNetWorth();
        return ok(data.netWorthSummary);
      }

      case 'get_monthly_summary': {
        const now = new Date();
        const month = args.month || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        const data: any = await api.getMonthlySummary(month);
        return ok({ month, ...data.summary });
      }

      case 'get_categories': {
        const data: any = await api.getCategories();
        return ok({ categories: data.categories || [], groups: data.categoryGroups || [] });
      }

      case 'get_account_snapshots': {
        const startDate = parseFlexibleDate(args.start_date);
        const endDate = parseFlexibleDate(args.end_date);
        const data: any = await api.getAccountSnapshots(startDate, endDate);
        return ok(data.accountSnapshots);
      }

      case 'get_portfolio': {
        const startDate = args.start_date ? parseFlexibleDate(args.start_date) : undefined;
        const endDate = args.end_date ? parseFlexibleDate(args.end_date) : undefined;
        const data: any = await api.getPortfolio(startDate, endDate);
        return ok(data.portfolio);
      }

      case 'get_tags': {
        const data: any = await api.getTags();
        return ok(data.householdTransactionTags || []);
      }

      case 'get_recurring_transactions': {
        const data: any = await api.getRecurringTransactions();
        return ok(data.recurringTransactionItems || []);
      }

      case 'get_transaction_rules': {
        const data: any = await api.getTransactionRules();
        return ok(data.transactionRules || []);
      }

      case 'get_goals': {
        const data: any = await api.getGoals();
        return ok(data.goals || []);
      }

      case 'get_institutions': {
        const data: any = await api.getInstitutions();
        return ok(data.credentials || []);
      }

      default:
        return err(name, `Unknown tool: ${name}`);
    }
  } catch (e) {
    return err(name, e);
  }
}
