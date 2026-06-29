import * as api from '../api.js';

function ok(data: any) { return { success: true, data }; }
function err(tool: string, e: unknown) {
  return { success: false, tool, error: e instanceof Error ? e.message : String(e) };
}

export const RULE_TOOLS = [
  {
    name: 'create_transaction_rule',
    description: 'Create a transaction auto-categorization rule. Merchant pattern → category, with optional tag, hide, and review actions.',
    inputSchema: {
      type: 'object',
      properties: {
        merchant_criteria_operator: {
          type: 'string',
          enum: ['contains', 'eq'],
          description: 'How to match merchant name: "contains" (default) or "eq" (exact)',
        },
        merchant_criteria_value: { type: 'string', description: 'Single merchant name/pattern to match' },
        merchant_criteria_values: {
          type: 'array', items: { type: 'string' },
          description: 'Multiple merchant patterns (all share the same operator)',
        },
        amount_operator: { type: 'string', description: 'Amount comparison: gt, lt, eq, between' },
        amount_value: { type: 'number', description: 'Amount threshold' },
        amount_is_expense: { type: 'boolean', description: 'true = expense/outflow, false = income/inflow (default true)' },
        set_category_id: { type: 'string', description: 'Category ID to assign (use get_categories)' },
        set_merchant_name: { type: 'string', description: 'Merchant name to rename to' },
        add_tag_ids: { type: 'array', items: { type: 'string' }, description: 'Tag IDs to add (use get_tags)' },
        hide_from_reports: { type: 'boolean', description: 'Hide matching transactions from reports' },
        review_status: { type: 'string', description: 'Set review status action' },
        account_ids: { type: 'array', items: { type: 'string' }, description: 'Limit rule to specific accounts' },
        apply_to_existing: { type: 'boolean', description: 'Apply rule to existing transactions (default false)' },
      },
    },
  },
  {
    name: 'update_transaction_rule',
    description: 'Update an existing transaction rule by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        rule_id: { type: 'string', description: 'Rule ID (use get_transaction_rules)' },
        merchant_criteria_operator: { type: 'string', enum: ['contains', 'eq'] },
        merchant_criteria_value: { type: 'string' },
        merchant_criteria_values: { type: 'array', items: { type: 'string' } },
        amount_operator: { type: 'string' },
        amount_value: { type: 'number' },
        amount_is_expense: { type: 'boolean' },
        set_category_id: { type: 'string' },
        set_merchant_name: { type: 'string' },
        add_tag_ids: { type: 'array', items: { type: 'string' } },
        hide_from_reports: { type: 'boolean' },
        review_status: { type: 'string' },
        account_ids: { type: 'array', items: { type: 'string' } },
        apply_to_existing: { type: 'boolean' },
      },
      required: ['rule_id'],
    },
  },
  {
    name: 'delete_transaction_rule',
    description: 'Delete a transaction rule by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        rule_id: { type: 'string', description: 'Rule ID to delete' },
      },
      required: ['rule_id'],
    },
  },
  {
    name: 'update_merchant',
    description: 'Rename a merchant globally or update its recurring stream settings (frequency, amount, base date).',
    inputSchema: {
      type: 'object',
      properties: {
        merchant_id: { type: 'string', description: 'Merchant ID (find via get_transactions or get_recurring_transactions)' },
        name: { type: 'string', description: 'New merchant display name' },
        is_recurring: { type: 'boolean', description: 'Whether this merchant has a recurring stream' },
        frequency: { type: 'string', description: 'Recurrence frequency: weekly, biweekly, twice_a_month, monthly, quarterly, semiannually, annually' },
        base_date: { type: 'string', description: 'Anchor date YYYY-MM-DD' },
        amount: { type: 'number', description: 'Expected recurring amount (negative = expense)' },
        is_active: { type: 'boolean', description: 'Whether the recurring stream is actively tracked' },
      },
      required: ['merchant_id'],
    },
  },
  {
    name: 'get_merchant',
    description: 'Get details for a specific merchant including recurring stream configuration.',
    inputSchema: {
      type: 'object',
      properties: {
        merchant_id: { type: 'string' },
      },
      required: ['merchant_id'],
    },
  },
];

function buildRuleInput(args: Record<string, any>, includeId = false): Record<string, any> {
  const ruleInput: Record<string, any> = {
    applyToExistingTransactions: args.apply_to_existing || false,
  };

  if (includeId && args.rule_id) ruleInput.id = args.rule_id;

  const merchantOp = args.merchant_criteria_operator || 'contains';
  const merchantValues: string[] = args.merchant_criteria_values?.filter(Boolean) || [];
  if (!merchantValues.length && args.merchant_criteria_value) {
    merchantValues.push(args.merchant_criteria_value);
  }
  if (merchantValues.length) {
    ruleInput.merchantNameCriteria = merchantValues.map((v: string) => ({
      operator: merchantOp,
      value: v,
    }));
  }

  if (args.amount_operator && args.amount_value != null) {
    ruleInput.amountCriteria = {
      operator: args.amount_operator,
      isExpense: args.amount_is_expense !== false,
      value: args.amount_value,
      valueRange: null,
    };
  }

  if (args.account_ids?.length) ruleInput.accountIds = args.account_ids;
  if (args.set_category_id) ruleInput.setCategoryAction = args.set_category_id;
  if (args.set_merchant_name) ruleInput.setMerchantAction = args.set_merchant_name;
  if (args.add_tag_ids?.length) ruleInput.addTagsAction = args.add_tag_ids;
  if (args.hide_from_reports != null) ruleInput.setHideFromReportsAction = args.hide_from_reports;
  if (args.review_status) ruleInput.reviewStatusAction = args.review_status;

  return ruleInput;
}

export async function handleRuleTool(name: string, args: Record<string, any>): Promise<any> {
  try {
    switch (name) {
      case 'create_transaction_rule': {
        const input = buildRuleInput(args, false);
        const data: any = await api.createTransactionRule(input);
        const errors = data.createTransactionRuleV2?.errors;
        if (errors?.message || errors?.fieldErrors?.length) {
          return { success: false, errors };
        }
        return ok({ created: true, message: 'Rule created successfully' });
      }

      case 'update_transaction_rule': {
        const input = buildRuleInput(args, true);
        const data: any = await api.updateTransactionRule(input);
        const errors = data.updateTransactionRuleV2?.errors;
        if (errors?.message || errors?.fieldErrors?.length) {
          return { success: false, errors };
        }
        return ok({ updated: true, ruleId: args.rule_id });
      }

      case 'delete_transaction_rule': {
        const data: any = await api.deleteTransactionRule(args.rule_id);
        const deleteResult = data.deleteTransactionRule || {};
        const errors = deleteResult.errors;
        if (errors?.message || errors?.fieldErrors?.length) {
          return { success: false, errors };
        }
        if (deleteResult.deleted === false) {
          return { success: false, message: 'Rule was not deleted' };
        }
        return ok({ deleted: true, ruleId: args.rule_id });
      }

      case 'update_merchant': {
        const data: any = await api.updateMerchant(args.merchant_id, {
          name: args.name,
          isRecurring: args.is_recurring,
          frequency: args.frequency,
          baseDate: args.base_date,
          amount: args.amount,
          isActive: args.is_active,
        });
        const errors = data.updateMerchant?.errors;
        if (errors?.message || errors?.fieldErrors?.length) {
          return { success: false, errors };
        }
        return ok(data.updateMerchant?.merchant);
      }

      case 'get_merchant': {
        const data: any = await api.getMerchant(args.merchant_id);
        if (!data.merchant) {
          return { success: false, message: 'Merchant not found' };
        }
        const m = data.merchant;
        const stream = m.recurringTransactionStream;
        return ok({
          id: m.id,
          name: m.name,
          logoUrl: m.logoUrl,
          transactionCount: m.transactionCount,
          ruleCount: m.ruleCount,
          canBeDeleted: m.canBeDeleted,
          hasActiveRecurringStreams: m.hasActiveRecurringStreams,
          recurringStream: stream ? {
            id: stream.id,
            frequency: stream.frequency,
            amount: stream.amount,
            baseDate: stream.baseDate,
            isActive: stream.isActive,
          } : null,
        });
      }

      default:
        return err(name, `Unknown tool: ${name}`);
    }
  } catch (e) {
    return err(name, e);
  }
}
