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
export declare function formatTransactionCompact(txn: any): CompactTransaction;
export declare function formatTransactionsCompact(txns: any[]): CompactTransaction[];
//# sourceMappingURL=format.d.ts.map