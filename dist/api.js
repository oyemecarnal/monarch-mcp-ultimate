"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAccounts = getAccounts;
exports.getAccountBalance = getAccountBalance;
exports.getTransactions = getTransactions;
exports.getSpendingByCategory = getSpendingByCategory;
exports.getSpendingSummary = getSpendingSummary;
exports.getBudgetSummary = getBudgetSummary;
exports.getCashflow = getCashflow;
exports.getNetWorth = getNetWorth;
exports.getMonthlySummary = getMonthlySummary;
exports.getCategories = getCategories;
exports.getAccountSnapshots = getAccountSnapshots;
exports.getPortfolio = getPortfolio;
exports.getTags = getTags;
exports.getRecurringTransactions = getRecurringTransactions;
exports.getTransactionRules = getTransactionRules;
exports.getGoals = getGoals;
exports.getInstitutions = getInstitutions;
exports.updateTransaction = updateTransaction;
exports.createTransaction = createTransaction;
exports.deleteTransaction = deleteTransaction;
exports.setTransactionTags = setTransactionTags;
exports.splitTransaction = splitTransaction;
exports.createCategory = createCategory;
exports.deleteCategory = deleteCategory;
exports.createTag = createTag;
exports.updateAccount = updateAccount;
exports.deleteAccount = deleteAccount;
exports.createManualAccount = createManualAccount;
exports.refreshAccounts = refreshAccounts;
exports.setBudgetAmount = setBudgetAmount;
exports.createTransactionRule = createTransactionRule;
exports.updateTransactionRule = updateTransactionRule;
exports.deleteTransactionRule = deleteTransactionRule;
exports.getMerchant = getMerchant;
exports.updateMerchant = updateMerchant;
const auth_js_1 = require("./auth.js");
// Singleton client — instantiated once on first use
let _client = null;
function getClient() {
    if (!_client)
        _client = (0, auth_js_1.createGraphQLClient)();
    return _client;
}
async function gql(query, variables) {
    return getClient().request(query, variables);
}
// ─── READ ────────────────────────────────────────────────────────────────────
async function getAccounts() {
    return gql(`
    query GetAccounts {
      accounts {
        id displayName syncDisabled deactivatedAt isHidden isAsset mask
        createdAt updatedAt displayLastUpdatedAt currentBalance displayBalance
        includeInNetWorth hideFromList hideTransactionsFromReports
        includeBalanceInNetWorth dataProvider dataProviderAccountId
        isManual transactionsCount holdingsCount order logoUrl
        type { display group name __typename }
        subtype { name display __typename }
        institution { id name primaryColor url __typename }
        __typename
      }
    }
  `);
}
async function getAccountBalance(accountId) {
    return gql(`
    query GetAccountBalance($id: UUID!) {
      account(id: $id) {
        id displayName currentBalance displayBalance isAsset includeInNetWorth
        type { display group name __typename }
        __typename
      }
    }
  `, { id: accountId });
}
async function getTransactions(options = {}) {
    const { limit = 100, offset = 0, startDate, endDate, accountIds, categoryIds, tagIds, searchQuery, hasAttachments, hasNotes, hiddenFromReports, isSplit, isRecurring, needsReview, } = options;
    const filters = {};
    if (startDate)
        filters.startDate = startDate;
    if (endDate)
        filters.endDate = endDate;
    if (accountIds?.length)
        filters.accountIds = accountIds;
    if (categoryIds?.length)
        filters.categoryIds = categoryIds;
    if (tagIds?.length)
        filters.tagIds = tagIds;
    if (searchQuery)
        filters.search = searchQuery;
    if (hasAttachments != null)
        filters.hasAttachments = hasAttachments;
    if (hasNotes != null)
        filters.hasNotes = hasNotes;
    if (hiddenFromReports != null)
        filters.hiddenFromReports = hiddenFromReports;
    if (isSplit != null)
        filters.isSplit = isSplit;
    if (isRecurring != null)
        filters.isRecurring = isRecurring;
    if (needsReview != null)
        filters.needsReview = needsReview;
    return gql(`
    query GetTransactionsList($offset: Int, $limit: Int, $filters: TransactionFilterInput, $orderBy: TransactionOrdering) {
      allTransactions(filters: $filters) {
        totalCount
        results(offset: $offset, limit: $limit, orderBy: $orderBy) {
          id amount pending date plaidName notes hideFromReports needsReview
          category { id name icon __typename }
          merchant { id name logoUrl __typename }
          account { id displayName __typename }
          tags { id name color __typename }
          attachments { id __typename }
          __typename
        }
        __typename
      }
    }
  `, { offset, limit, filters, orderBy: 'date' });
}
async function getSpendingByCategory(startDate, endDate) {
    return gql(`
    query GetSpendingByCategory($startDate: Date!, $endDate: Date!) {
      summary: aggregates(filters: { startDate: $startDate, endDate: $endDate }, groupBy: ["category"]) {
        groupBy {
          category { id name icon group { id name type __typename } __typename }
          __typename
        }
        summary { sum __typename }
        __typename
      }
    }
  `, { startDate, endDate });
}
async function getSpendingSummary(startDate, endDate) {
    const filters = {};
    if (startDate)
        filters.startDate = startDate;
    if (endDate)
        filters.endDate = endDate;
    return gql(`
    query Common_GetCashFlowEntityAggregates($filters: TransactionFilterInput) {
      byCategory: aggregates(filters: $filters, groupBy: ["category"]) {
        groupBy {
          category {
            id name icon
            group { id type __typename }
            __typename
          }
          __typename
        }
        summary { sum __typename }
        __typename
      }
      byCategoryGroup: aggregates(filters: $filters, groupBy: ["categoryGroup"]) {
        groupBy {
          categoryGroup { id name type __typename }
          __typename
        }
        summary { sum __typename }
        __typename
      }
      byMerchant: aggregates(filters: $filters, groupBy: ["merchant"]) {
        groupBy {
          merchant { id name logoUrl __typename }
          __typename
        }
        summary { sumIncome sumExpense __typename }
        __typename
      }
      summary: aggregates(filters: $filters, fillEmptyValues: true) {
        summary { sumIncome sumExpense savings savingsRate __typename }
        __typename
      }
    }
  `, { filters });
}
async function getBudgetSummary(startDate, endDate) {
    return gql(`
    query Common_GetJointPlanningData($startDate: Date!, $endDate: Date!) {
      budgetSystem
      budgetData(startMonth: $startDate, endMonth: $endDate) {
        monthlyAmountsByCategory {
          category { id name __typename }
          monthlyAmounts { month plannedAmount actualAmount __typename }
          __typename
        }
        __typename
      }
    }
  `, { startDate, endDate });
}
async function getCashflow(startDate, endDate) {
    return gql(`
    query GetCashflow($filters: TransactionFilterInput) {
      summary: aggregateTransactionSummary(filters: $filters) {
        savings savingsRate
        income { total byCategory { category { id name __typename } amount __typename } __typename }
        expenses { total byCategory { category { id name __typename } amount __typename } __typename }
        __typename
      }
    }
  `, { filters: { startDate, endDate } });
}
async function getNetWorth() {
    return gql(`
    query GetNetWorth {
      netWorthSummary {
        netWorth assets liabilities
        __typename
      }
    }
  `);
}
async function getMonthlySummary(month) {
    const startDate = `${month}-01`;
    const d = new Date(startDate);
    const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    const endDate = `${month}-${String(lastDay).padStart(2, '0')}`;
    return gql(`
    query GetMonthlySummary($startDate: Date!, $endDate: Date!) {
      summary: aggregateTransactionSummary(filters: { startDate: $startDate, endDate: $endDate }) {
        savings savingsRate
        income { total __typename }
        expenses { total __typename }
        __typename
      }
    }
  `, { startDate, endDate });
}
async function getCategories() {
    return gql(`
    query GetCategories {
      categories {
        id name systemCategory isSystemCategory isDisabled order icon
        group { id name type __typename }
        __typename
      }
      categoryGroups { id name order type updatedAt createdAt __typename }
    }
  `);
}
async function getAccountSnapshots(startDate, endDate) {
    return gql(`
    query GetAccountSnapshots($startDate: Date!, $endDate: Date!) {
      accountSnapshots(filters: { startDate: $startDate, endDate: $endDate }) {
        date
        accounts {
          account { id displayName type { group __typename } __typename }
          signedBalance
          __typename
        }
        __typename
      }
    }
  `, { startDate, endDate });
}
async function getPortfolio(startDate, endDate) {
    const now = new Date();
    const sd = startDate || `${now.getFullYear()}-01-01`;
    const ed = endDate || now.toISOString().split('T')[0];
    return gql(`
    query Web_GetInvestmentPortfolio($portfolioInput: PortfolioInput) {
      portfolio(input: $portfolioInput) {
        performance {
          totalValue totalBasis totalChangePercent totalChangeDollars oneDayChangePercent
          historicalChart { date returnPercent __typename }
          __typename
        }
        aggregateHoldings {
          edges {
            node {
              id quantity basis totalValue securityPriceChangeDollars securityPriceChangePercent lastSyncedAt
              holdings {
                id type typeDisplay name ticker closingPrice closingPriceUpdatedAt quantity value
                account { id mask logoUrl displayName currentBalance type { name display __typename } __typename }
                __typename
              }
              security {
                id name ticker currentPrice currentPriceUpdatedAt closingPrice type typeDisplay __typename
              }
              __typename
            }
            __typename
          }
          __typename
        }
        __typename
      }
    }
  `, { portfolioInput: { startDate: sd, endDate: ed } });
}
async function getTags() {
    return gql(`
    query GetTransactionTags {
      householdTransactionTags {
        id name color order transactionCount __typename
      }
    }
  `);
}
async function getRecurringTransactions() {
    return gql(`
    query GetRecurringTransactionItems {
      recurringTransactionItems {
        stream {
          id frequency isActive merchantName description
          merchant { id name __typename }
          category { id name __typename }
          __typename
        }
        pastTransactions { id amount date plaidName __typename }
        nextForecastedTransaction { date amount __typename }
        __typename
      }
    }
  `);
}
async function getTransactionRules() {
    return gql(`
    query GetTransactionRules {
      transactionRules {
        id order merchantCriteriaUseOriginalStatement
        merchantCriteria { operator value __typename }
        originalStatementCriteria { operator value __typename }
        merchantNameCriteria { operator value __typename }
        amountCriteria {
          operator isExpense value
          valueRange { lower upper __typename }
          __typename
        }
        categoryIds accountIds
        categories { id name icon __typename }
        accounts { id displayName __typename }
        setMerchantAction { id name __typename }
        setCategoryAction { id name icon __typename }
        addTagsAction { id name color __typename }
        linkGoalAction { id name __typename }
        setHideFromReportsAction reviewStatusAction
        recentApplicationCount lastAppliedAt
        __typename
      }
    }
  `);
}
async function getGoals() {
    return gql(`
    query GetGoals {
      goals {
        id name targetAmount currentAmount targetDate completedAt
        __typename
      }
    }
  `);
}
async function getInstitutions() {
    return gql(`
    query GetInstitutions {
      credentials {
        id updateRequired dataProvider disconnectedFromDataProviderAt
        institution { id plaidInstitutionId name status primaryColor url logoUrl __typename }
        __typename
      }
    }
  `);
}
// ─── WRITE — TRANSACTIONS ────────────────────────────────────────────────────
async function updateTransaction(transactionId, options) {
    const input = { id: transactionId };
    if (options.categoryId !== undefined)
        input.category = options.categoryId;
    if (options.merchantName !== undefined)
        input.name = options.merchantName;
    if (options.amount !== undefined)
        input.amount = options.amount;
    if (options.date !== undefined)
        input.date = options.date;
    if (options.hideFromReports !== undefined)
        input.hideFromReports = Boolean(options.hideFromReports);
    if (options.needsReview !== undefined)
        input.needsReview = Boolean(options.needsReview);
    if (options.notes !== undefined)
        input.notes = options.notes;
    if (options.goalId !== undefined)
        input.goalId = options.goalId;
    return gql(`
    mutation Web_TransactionDrawerUpdateTransaction($input: UpdateTransactionMutationInput!) {
      updateTransaction(input: $input) {
        transaction {
          id amount pending date hideFromReports needsReview plaidName notes
          category { id name __typename }
          merchant { id name __typename }
          tags { id name __typename }
          __typename
        }
        errors { fieldErrors { field messages __typename } message code __typename }
        __typename
      }
    }
  `, { input });
}
async function createTransaction(options) {
    return gql(`
    mutation Common_CreateTransactionMutation($input: CreateTransactionMutationInput!) {
      createTransaction(input: $input) {
        errors { fieldErrors { field messages __typename } message code __typename }
        transaction { id __typename }
        __typename
      }
    }
  `, {
        input: {
            date: options.date,
            accountId: options.accountId,
            amount: Math.round(options.amount * 100) / 100,
            merchantName: options.merchantName,
            categoryId: options.categoryId,
            notes: options.notes || '',
            shouldUpdateBalance: options.updateBalance || false,
        },
    });
}
async function deleteTransaction(transactionId) {
    return gql(`
    mutation Common_DeleteTransactionMutation($input: DeleteTransactionMutationInput!) {
      deleteTransaction(input: $input) {
        deleted
        errors { fieldErrors { field messages __typename } message code __typename }
        __typename
      }
    }
  `, { input: { transactionId } });
}
async function setTransactionTags(transactionId, tagIds) {
    return gql(`
    mutation Web_SetTransactionTags($input: SetTransactionTagsInput!) {
      setTransactionTags(input: $input) {
        errors { fieldErrors { field messages __typename } message code __typename }
        transaction { id tags { id name __typename } __typename }
        __typename
      }
    }
  `, { input: { transactionId, tagIds } });
}
async function splitTransaction(transactionId, splits) {
    return gql(`
    mutation Common_SplitTransactionMutation($input: UpdateTransactionSplitMutationInput!) {
      updateTransactionSplit(input: $input) {
        errors { fieldErrors { field messages __typename } message code __typename }
        transaction { id __typename }
        __typename
      }
    }
  `, {
        input: {
            transactionId,
            splitData: splits.map(s => ({
                merchantName: s.merchantName || '',
                amount: s.amount,
                categoryId: s.categoryId,
                notes: s.notes || '',
            })),
        },
    });
}
// ─── WRITE — CATEGORIES ──────────────────────────────────────────────────────
async function createCategory(options) {
    const now = new Date();
    return gql(`
    mutation Web_CreateCategory($input: CreateCategoryInput!) {
      createCategory(input: $input) {
        errors { fieldErrors { field messages __typename } message code __typename }
        category { id name group { id name __typename } __typename }
        __typename
      }
    }
  `, {
        input: {
            group: options.groupId,
            name: options.name,
            icon: options.icon || '❓',
            rolloverEnabled: options.rolloverEnabled || false,
            rolloverType: 'monthly',
            rolloverStartMonth: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`,
        },
    });
}
async function deleteCategory(categoryId, moveToCategoryId) {
    return gql(`
    mutation Web_DeleteCategory($id: UUID!, $moveToCategoryId: UUID) {
      deleteCategory(id: $id, moveToCategoryId: $moveToCategoryId) {
        errors { fieldErrors { field messages __typename } message code __typename }
        deleted __typename
      }
    }
  `, { id: categoryId, moveToCategoryId });
}
async function createTag(name, color = '#19D2A5') {
    return gql(`
    mutation Common_CreateTransactionTag($input: CreateTransactionTagInput!) {
      createTransactionTag(input: $input) {
        tag { id name color order transactionCount __typename }
        errors { message __typename }
        __typename
      }
    }
  `, { input: { name, color } });
}
// ─── WRITE — ACCOUNTS ────────────────────────────────────────────────────────
async function updateAccount(accountId, options) {
    const input = { id: accountId };
    if (options.name !== undefined)
        input.name = options.name;
    if (options.displayBalance !== undefined)
        input.displayBalance = options.displayBalance;
    if (options.includeInNetWorth !== undefined)
        input.includeInNetWorth = options.includeInNetWorth;
    if (options.hideFromList !== undefined)
        input.hideFromList = options.hideFromList;
    if (options.hideTransactionsFromReports !== undefined)
        input.hideTransactionsFromReports = options.hideTransactionsFromReports;
    return gql(`
    mutation Common_UpdateAccount($input: UpdateAccountMutationInput!) {
      updateAccount(input: $input) {
        account { id displayName currentBalance includeInNetWorth hideFromList __typename }
        errors { fieldErrors { field messages __typename } message code __typename }
        __typename
      }
    }
  `, { input });
}
async function deleteAccount(accountId) {
    return gql(`
    mutation Common_DeleteAccount($id: UUID!) {
      deleteAccount(id: $id) {
        deleted
        errors { fieldErrors { field messages __typename } message code __typename }
        __typename
      }
    }
  `, { id: accountId });
}
async function createManualAccount(options) {
    return gql(`
    mutation Common_CreateManualAccount($input: CreateManualAccountMutationInput!) {
      createManualAccount(input: $input) {
        account { id displayName currentBalance __typename }
        errors { fieldErrors { field messages __typename } message code __typename }
        __typename
      }
    }
  `, {
        input: {
            name: options.name,
            type: options.type,
            subtype: options.subtype,
            currentBalance: options.balance,
            isAsset: options.isAsset ?? true,
        },
    });
}
async function refreshAccounts(accountIds) {
    // If no IDs provided, fetch all and refresh active ones
    if (!accountIds?.length) {
        const data = await getAccounts();
        accountIds = (data.accounts || [])
            .filter((a) => !a.syncDisabled && !a.deactivatedAt && !a.isManual)
            .map((a) => a.id);
    }
    return gql(`
    mutation Web_RefreshAccounts($input: RequestRefreshAccountsMutationInput!) {
      requestRefreshFinancialData(input: $input) {
        success
        errors { fieldErrors { field messages __typename } message code __typename }
        __typename
      }
    }
  `, { input: { accountIds } });
}
// ─── WRITE — BUDGETS ─────────────────────────────────────────────────────────
async function setBudgetAmount(options) {
    const now = new Date();
    const startDate = options.startDate ||
        `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
    return gql(`
    mutation Common_UpdateBudgetItem($input: UpdateOrCreateBudgetItemMutationInput!) {
      updateOrCreateBudgetItem(input: $input) {
        budgetItem { id budgetAmount __typename }
        __typename
      }
    }
  `, {
        input: {
            startDate,
            timeframe: 'month',
            categoryId: options.categoryId,
            categoryGroupId: options.categoryGroupId,
            amount: options.amount,
            applyToFuture: options.applyToFuture || false,
        },
    });
}
// ─── WRITE — RULES ───────────────────────────────────────────────────────────
async function createTransactionRule(input) {
    return gql(`
    mutation Common_CreateTransactionRuleMutationV2($input: CreateTransactionRuleInput!) {
      createTransactionRuleV2(input: $input) {
        errors {
          fieldErrors { field messages __typename }
          message code __typename
        }
        __typename
      }
    }
  `, { input });
}
async function updateTransactionRule(input) {
    return gql(`
    mutation Common_UpdateTransactionRuleMutationV2($input: UpdateTransactionRuleInput!) {
      updateTransactionRuleV2(input: $input) {
        errors {
          fieldErrors { field messages __typename }
          message code __typename
        }
        __typename
      }
    }
  `, { input });
}
async function deleteTransactionRule(id) {
    return gql(`
    mutation Common_DeleteTransactionRule($id: ID!) {
      deleteTransactionRule(id: $id) {
        deleted
        errors {
          fieldErrors { field messages __typename }
          message code __typename
        }
        __typename
      }
    }
  `, { id });
}
// ─── WRITE — MERCHANTS ───────────────────────────────────────────────────────
async function getMerchant(merchantId) {
    return gql(`
    query Common_GetEditMerchant($merchantId: ID!) {
      merchant(id: $merchantId) {
        id name logoUrl transactionCount ruleCount canBeDeleted hasActiveRecurringStreams
        recurringTransactionStream {
          id frequency amount baseDate isActive __typename
        }
        __typename
      }
    }
  `, { merchantId });
}
async function updateMerchant(merchantId, options) {
    const merchantInput = { merchantId };
    if (options.name !== undefined)
        merchantInput.name = options.name;
    const recurrence = {};
    if (options.isRecurring !== undefined)
        recurrence.isRecurring = options.isRecurring;
    if (options.frequency !== undefined)
        recurrence.frequency = options.frequency;
    if (options.baseDate !== undefined)
        recurrence.baseDate = options.baseDate;
    if (options.amount !== undefined)
        recurrence.amount = options.amount;
    if (options.isActive !== undefined)
        recurrence.isActive = options.isActive;
    if (Object.keys(recurrence).length > 0)
        merchantInput.recurrence = recurrence;
    return gql(`
    mutation Common_UpdateMerchant($input: UpdateMerchantInput!) {
      updateMerchant(input: $input) {
        merchant {
          id name
          recurringTransactionStream { id frequency amount baseDate isActive __typename }
          __typename
        }
        errors { fieldErrors { field messages __typename } message code __typename }
        __typename
      }
    }
  `, { input: merchantInput });
}
//# sourceMappingURL=api.js.map