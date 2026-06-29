import * as api from '../api.js';

function ok(data: any) { return { success: true, data }; }
function err(tool: string, e: unknown) {
  return { success: false, tool, error: e instanceof Error ? e.message : String(e) };
}

export const BUDGET_TOOLS = [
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

export async function handleBudgetTool(name: string, args: Record<string, any>): Promise<any> {
  try {
    switch (name) {
      case 'set_budget_amount': {
        const data: any = await api.setBudgetAmount({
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
  } catch (e) {
    return err(name, e);
  }
}
