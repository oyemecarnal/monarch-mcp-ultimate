/**
 * Compact transaction formatter — minimal token-efficient shape.
 * Omits pending/notes when falsy to save tokens.
 */

export interface CompactTransaction {
  id: string;
  date: string;
  amount: number;
  merchant: string | null;
  plaidName: string | null;
  category: string | null;
  categoryId: string | null;
  account: string | null;
  needsReview: boolean;
  pending?: true;
  notes?: string;
}

export function formatTransactionCompact(txn: any): CompactTransaction {
  const cat = txn?.category;
  const merchant = txn?.merchant;
  const account = txn?.account;

  const compact: CompactTransaction = {
    id: txn?.id ?? '',
    date: txn?.date ?? '',
    amount: txn?.amount ?? 0,
    merchant: typeof merchant === 'object' && merchant ? merchant.name ?? null : null,
    plaidName: txn?.plaidName ?? null,
    category: typeof cat === 'object' && cat ? cat.name ?? null : null,
    categoryId: typeof cat === 'object' && cat ? cat.id ?? null : null,
    account: typeof account === 'object' && account ? account.displayName ?? null : null,
    needsReview: txn?.needsReview ?? false,
  };

  if (txn?.pending) compact.pending = true;
  if (txn?.notes) compact.notes = txn.notes;

  return compact;
}

export function formatTransactionsCompact(txns: any[]): CompactTransaction[] {
  return (Array.isArray(txns) ? txns : []).map(formatTransactionCompact);
}
