export declare function getAccounts(): Promise<any>;
export declare function getAccountBalance(accountId: string): Promise<any>;
export declare function getTransactions(options?: {
    limit?: number;
    offset?: number;
    startDate?: string;
    endDate?: string;
    accountIds?: string[];
    categoryIds?: string[];
    tagIds?: string[];
    searchQuery?: string;
    hasAttachments?: boolean;
    hasNotes?: boolean;
    hiddenFromReports?: boolean;
    isSplit?: boolean;
    isRecurring?: boolean;
    needsReview?: boolean;
}): Promise<any>;
export declare function getSpendingByCategory(startDate: string, endDate: string): Promise<any>;
export declare function getSpendingSummary(startDate?: string, endDate?: string): Promise<any>;
export declare function getBudgetSummary(startDate: string, endDate: string): Promise<any>;
export declare function getCashflow(startDate: string, endDate: string): Promise<any>;
export declare function getNetWorth(): Promise<any>;
export declare function getMonthlySummary(month: string): Promise<any>;
export declare function getCategories(): Promise<any>;
export declare function getAccountSnapshots(startDate: string, endDate: string): Promise<any>;
export declare function getPortfolio(startDate?: string, endDate?: string): Promise<any>;
export declare function getTags(): Promise<any>;
export declare function getRecurringTransactions(): Promise<any>;
export declare function getTransactionRules(): Promise<any>;
export declare function getGoals(): Promise<any>;
export declare function getInstitutions(): Promise<any>;
export declare function updateTransaction(transactionId: string, options: {
    categoryId?: string;
    merchantName?: string;
    amount?: number;
    date?: string;
    hideFromReports?: boolean;
    needsReview?: boolean;
    notes?: string;
    goalId?: string;
}): Promise<any>;
export declare function createTransaction(options: {
    date: string;
    accountId: string;
    amount: number;
    merchantName: string;
    categoryId: string;
    notes?: string;
    updateBalance?: boolean;
}): Promise<any>;
export declare function deleteTransaction(transactionId: string): Promise<any>;
export declare function setTransactionTags(transactionId: string, tagIds: string[]): Promise<any>;
export declare function splitTransaction(transactionId: string, splits: {
    merchantName?: string;
    amount: number;
    categoryId?: string;
    notes?: string;
}[]): Promise<any>;
export declare function createCategory(options: {
    groupId: string;
    name: string;
    icon?: string;
    rolloverEnabled?: boolean;
}): Promise<any>;
export declare function deleteCategory(categoryId: string, moveToCategoryId?: string): Promise<any>;
export declare function createTag(name: string, color?: string): Promise<any>;
export declare function updateAccount(accountId: string, options: {
    name?: string;
    displayBalance?: number;
    includeInNetWorth?: boolean;
    hideFromList?: boolean;
    hideTransactionsFromReports?: boolean;
}): Promise<any>;
export declare function deleteAccount(accountId: string): Promise<any>;
export declare function createManualAccount(options: {
    name: string;
    type: string;
    subtype: string;
    balance: number;
    isAsset?: boolean;
}): Promise<any>;
export declare function refreshAccounts(accountIds?: string[]): Promise<any>;
export declare function setBudgetAmount(options: {
    amount: number;
    categoryId?: string;
    categoryGroupId?: string;
    startDate?: string;
    applyToFuture?: boolean;
}): Promise<any>;
export declare function createTransactionRule(input: Record<string, any>): Promise<any>;
export declare function updateTransactionRule(input: Record<string, any>): Promise<any>;
export declare function deleteTransactionRule(id: string): Promise<any>;
export declare function getMerchant(merchantId: string): Promise<any>;
export declare function updateMerchant(merchantId: string, options: {
    name?: string;
    isRecurring?: boolean;
    frequency?: string;
    baseDate?: string;
    amount?: number;
    isActive?: boolean;
}): Promise<any>;
//# sourceMappingURL=api.d.ts.map