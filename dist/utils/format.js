"use strict";
/**
 * Compact transaction formatter — minimal token-efficient shape.
 * Omits pending/notes when falsy to save tokens.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatTransactionCompact = formatTransactionCompact;
exports.formatTransactionsCompact = formatTransactionsCompact;
function formatTransactionCompact(txn) {
    const cat = txn?.category;
    const merchant = txn?.merchant;
    const account = txn?.account;
    const compact = {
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
    if (txn?.pending)
        compact.pending = true;
    if (txn?.notes)
        compact.notes = txn.notes;
    return compact;
}
function formatTransactionsCompact(txns) {
    return (Array.isArray(txns) ? txns : []).map(formatTransactionCompact);
}
//# sourceMappingURL=format.js.map