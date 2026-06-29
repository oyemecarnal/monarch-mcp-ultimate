import * as api from '../api.js';
import { parseFlexibleDate } from '../utils/dates.js';

function ok(data: any) { return { success: true, data }; }
function err(tool: string, e: unknown) {
  return { success: false, tool, error: e instanceof Error ? e.message : String(e) };
}

export const TRANSACTION_TOOLS = [
  {
    name: 'update_transaction',
    description: 'Update a transaction: category, merchant, amount, date, notes, hideFromReports, needsReview.',
    inputSchema: {
      type: 'object',
      properties: {
        transaction_id: { type: 'string', description: 'Transaction ID to update' },
        category_id: { type: 'string', description: 'Category ID to assign' },
        merchant_name: { type: 'string', description: 'Merchant name to set' },
        amount: { type: 'number', description: 'Transaction amount (negative = expense)' },
        date: { type: 'string', description: 'Date in YYYY-MM-DD' },
        notes: { type: 'string', description: 'Notes to set (empty string clears)' },
        hide_from_reports: { type: 'boolean', description: 'Hide from reports' },
        needs_review: { type: 'boolean', description: 'Mark as needs review' },
        goal_id: { type: 'string', description: 'Link to goal ID' },
      },
      required: ['transaction_id'],
    },
  },
  {
    name: 'mark_transaction_reviewed',
    description: 'Mark one or more transactions as reviewed (needsReview = false).',
    inputSchema: {
      type: 'object',
      properties: {
        transaction_id: { type: 'string', description: 'Single transaction ID' },
        transaction_ids: { type: 'array', items: { type: 'string' }, description: 'Multiple IDs' },
      },
    },
  },
  {
    name: 'create_transaction',
    description: 'Create a new manual transaction.',
    inputSchema: {
      type: 'object',
      properties: {
        date: { type: 'string', description: 'Date in YYYY-MM-DD or natural language' },
        account_id: { type: 'string', description: 'Account ID' },
        amount: { type: 'number', description: 'Amount (negative = expense, positive = income)' },
        merchant_name: { type: 'string', description: 'Merchant name' },
        category_id: { type: 'string', description: 'Category ID' },
        notes: { type: 'string' },
        update_balance: { type: 'boolean', description: 'Update account balance after creating' },
      },
      required: ['date', 'account_id', 'amount', 'merchant_name', 'category_id'],
    },
  },
  {
    name: 'delete_transaction',
    description: 'Delete a transaction by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        transaction_id: { type: 'string' },
      },
      required: ['transaction_id'],
    },
  },
  {
    name: 'set_transaction_tags',
    description: 'Set tags on a transaction. REPLACES all existing tags. Pass empty array to clear.',
    inputSchema: {
      type: 'object',
      properties: {
        transaction_id: { type: 'string' },
        tag_ids: { type: 'array', items: { type: 'string' }, description: 'Tag IDs to set' },
      },
      required: ['transaction_id', 'tag_ids'],
    },
  },
  {
    name: 'split_transaction',
    description: 'Split a transaction into multiple parts. Sum of split amounts must equal original. Pass empty splits array to remove splits.',
    inputSchema: {
      type: 'object',
      properties: {
        transaction_id: { type: 'string' },
        splits: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              amount: { type: 'number', description: 'Amount for this split (negative = expense)' },
              merchant_name: { type: 'string', description: 'Merchant name for this split' },
              category_id: { type: 'string', description: 'Category ID for this split' },
              notes: { type: 'string' },
            },
            required: ['amount'],
          },
        },
      },
      required: ['transaction_id', 'splits'],
    },
  },
  {
    name: 'bulk_update_transactions',
    description: 'Update multiple transactions in parallel. Supports dry_run to preview changes.',
    inputSchema: {
      type: 'object',
      properties: {
        updates: {
          type: 'array',
          description: 'List of update objects',
          items: {
            type: 'object',
            properties: {
              transaction_id: { type: 'string' },
              category_id: { type: 'string' },
              merchant_name: { type: 'string' },
              notes: { type: 'string' },
              hide_from_reports: { type: 'boolean' },
              needs_review: { type: 'boolean' },
            },
            required: ['transaction_id'],
          },
        },
        dry_run: { type: 'boolean', description: 'If true, validate and return plan without executing' },
      },
      required: ['updates'],
    },
  },
];

export async function handleTransactionTool(name: string, args: Record<string, any>): Promise<any> {
  try {
    switch (name) {
      case 'update_transaction': {
        const options: Record<string, any> = {};
        if (args.category_id !== undefined) options.categoryId = args.category_id;
        if (args.merchant_name !== undefined) options.merchantName = args.merchant_name;
        if (args.amount !== undefined) options.amount = args.amount;
        if (args.date !== undefined) options.date = parseFlexibleDate(args.date);
        if (args.notes !== undefined) options.notes = args.notes;
        if (args.hide_from_reports !== undefined) options.hideFromReports = args.hide_from_reports;
        if (args.needs_review !== undefined) options.needsReview = args.needs_review;
        if (args.goal_id !== undefined) options.goalId = args.goal_id;

        const data: any = await api.updateTransaction(args.transaction_id, options);
        const errors = data.updateTransaction?.errors;
        if (errors?.message || errors?.fieldErrors?.length) {
          return { success: false, errors };
        }
        return ok(data.updateTransaction?.transaction);
      }

      case 'mark_transaction_reviewed': {
        const ids: string[] = args.transaction_ids?.length
          ? args.transaction_ids
          : args.transaction_id
            ? [args.transaction_id]
            : [];
        if (!ids.length) return err(name, 'Provide transaction_id or transaction_ids');

        const results = await Promise.allSettled(
          ids.map(id => api.updateTransaction(id, { needsReview: false }))
        );
        const success = results.filter(r => r.status === 'fulfilled').length;
        const failed = results.filter(r => r.status === 'rejected').length;
        return ok({ marked: success, failed, total: ids.length });
      }

      case 'create_transaction': {
        const date = parseFlexibleDate(args.date);
        const data: any = await api.createTransaction({
          date,
          accountId: args.account_id,
          amount: args.amount,
          merchantName: args.merchant_name,
          categoryId: args.category_id,
          notes: args.notes,
          updateBalance: args.update_balance,
        });
        const errors = data.createTransaction?.errors;
        if (errors?.message || errors?.fieldErrors?.length) {
          return { success: false, errors };
        }
        return ok({ created: true, transaction: data.createTransaction?.transaction });
      }

      case 'delete_transaction': {
        const data: any = await api.deleteTransaction(args.transaction_id);
        const errors = data.deleteTransaction?.errors;
        if (errors?.message || errors?.fieldErrors?.length) {
          return { success: false, errors };
        }
        return ok({ deleted: data.deleteTransaction?.deleted });
      }

      case 'set_transaction_tags': {
        const data: any = await api.setTransactionTags(args.transaction_id, args.tag_ids);
        const errors = data.setTransactionTags?.errors;
        if (errors?.message || errors?.fieldErrors?.length) {
          return { success: false, errors };
        }
        return ok(data.setTransactionTags?.transaction);
      }

      case 'split_transaction': {
        const splits = (args.splits || []).map((s: any) => ({
          merchantName: s.merchant_name,
          amount: s.amount,
          categoryId: s.category_id,
          notes: s.notes,
        }));
        const data: any = await api.splitTransaction(args.transaction_id, splits);
        const errors = data.updateTransactionSplit?.errors;
        if (errors?.message || errors?.fieldErrors?.length) {
          return { success: false, errors };
        }
        return ok({ split: true, partCount: splits.length });
      }

      case 'bulk_update_transactions': {
        if (args.dry_run) {
          return ok({
            dryRun: true,
            plan: args.updates.map((u: any) => ({
              transaction_id: u.transaction_id,
              changes: Object.keys(u).filter(k => k !== 'transaction_id'),
            })),
          });
        }

        const results = await Promise.allSettled(
          (args.updates as any[]).map(async (u) => {
            const options: Record<string, any> = {};
            if (u.category_id !== undefined) options.categoryId = u.category_id;
            if (u.merchant_name !== undefined) options.merchantName = u.merchant_name;
            if (u.notes !== undefined) options.notes = u.notes;
            if (u.hide_from_reports !== undefined) options.hideFromReports = u.hide_from_reports;
            if (u.needs_review !== undefined) options.needsReview = u.needs_review;
            return api.updateTransaction(u.transaction_id, options);
          })
        );

        const succeeded = results.filter(r => r.status === 'fulfilled').length;
        const failed = results
          .map((r, i) => r.status === 'rejected' ? { id: args.updates[i].transaction_id, error: (r as any).reason?.message } : null)
          .filter(Boolean);

        return ok({ succeeded, failed: failed.length, total: args.updates.length, failures: failed });
      }

      default:
        return err(name, `Unknown tool: ${name}`);
    }
  } catch (e) {
    return err(name, e);
  }
}
