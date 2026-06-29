import * as api from '../api.js';

function ok(data: any) { return { success: true, data }; }
function err(tool: string, e: unknown) {
  return { success: false, tool, error: e instanceof Error ? e.message : String(e) };
}

export const ACCOUNT_TOOLS = [
  {
    name: 'update_account',
    description: 'Rename an account, toggle net worth inclusion, or hide it.',
    inputSchema: {
      type: 'object',
      properties: {
        account_id: { type: 'string', description: 'Account ID' },
        name: { type: 'string', description: 'New display name' },
        display_balance: { type: 'number', description: 'Override display balance' },
        include_in_net_worth: { type: 'boolean' },
        hide_from_list: { type: 'boolean' },
        hide_transactions_from_reports: { type: 'boolean' },
      },
      required: ['account_id'],
    },
  },
  {
    name: 'delete_account',
    description: 'Delete an account by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        account_id: { type: 'string' },
      },
      required: ['account_id'],
    },
  },
  {
    name: 'create_manual_account',
    description: 'Create a new manual (non-linked) account.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Account name' },
        type: { type: 'string', description: 'Account type (e.g. depository, credit, investment, loan, other_asset, other_liability)' },
        subtype: { type: 'string', description: 'Account subtype (e.g. checking, savings, credit_card)' },
        balance: { type: 'number', description: 'Initial balance' },
        is_asset: { type: 'boolean', description: 'Whether this is an asset (default true)' },
      },
      required: ['name', 'type', 'subtype', 'balance'],
    },
  },
  {
    name: 'refresh_accounts',
    description: 'Request a data refresh for linked accounts. Optionally pass specific account IDs; defaults to all active linked accounts.',
    inputSchema: {
      type: 'object',
      properties: {
        account_ids: { type: 'array', items: { type: 'string' }, description: 'Specific account IDs to refresh (optional)' },
      },
    },
  },
];

export async function handleAccountTool(name: string, args: Record<string, any>): Promise<any> {
  try {
    switch (name) {
      case 'update_account': {
        const data: any = await api.updateAccount(args.account_id, {
          name: args.name,
          displayBalance: args.display_balance,
          includeInNetWorth: args.include_in_net_worth,
          hideFromList: args.hide_from_list,
          hideTransactionsFromReports: args.hide_transactions_from_reports,
        });
        const errors = data.updateAccount?.errors;
        if (errors?.message || errors?.fieldErrors?.length) {
          return { success: false, errors };
        }
        return ok(data.updateAccount?.account);
      }

      case 'delete_account': {
        const data: any = await api.deleteAccount(args.account_id);
        const errors = data.deleteAccount?.errors;
        if (errors?.message || errors?.fieldErrors?.length) {
          return { success: false, errors };
        }
        return ok({ deleted: data.deleteAccount?.deleted });
      }

      case 'create_manual_account': {
        const data: any = await api.createManualAccount({
          name: args.name,
          type: args.type,
          subtype: args.subtype,
          balance: args.balance,
          isAsset: args.is_asset,
        });
        const errors = data.createManualAccount?.errors;
        if (errors?.message || errors?.fieldErrors?.length) {
          return { success: false, errors };
        }
        return ok(data.createManualAccount?.account);
      }

      case 'refresh_accounts': {
        const data: any = await api.refreshAccounts(args.account_ids);
        const errors = data.requestRefreshFinancialData?.errors;
        if (errors?.message || errors?.fieldErrors?.length) {
          return { success: false, errors };
        }
        return ok({ success: data.requestRefreshFinancialData?.success });
      }

      default:
        return err(name, `Unknown tool: ${name}`);
    }
  } catch (e) {
    return err(name, e);
  }
}
