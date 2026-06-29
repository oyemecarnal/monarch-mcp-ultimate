"use strict";
/**
 * Intelligence tools — ported from randallt21/monarch/rules.py and maintain.py.
 * No external dependencies needed; pure analysis of transaction history.
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.INTELLIGENCE_TOOLS = void 0;
exports.handleIntelligenceTool = handleIntelligenceTool;
const api = __importStar(require("../api.js"));
function ok(data) { return { success: true, data }; }
function err(tool, e) {
    return { success: false, tool, error: e instanceof Error ? e.message : String(e) };
}
exports.INTELLIGENCE_TOOLS = [
    {
        name: 'get_rule_candidates',
        description: 'Analyze recent transactions and suggest new rules for merchants with a consistent category pattern. Returns merchant pattern, suggested category, confidence score, and transaction count. High-value input for create_transaction_rule.',
        inputSchema: {
            type: 'object',
            properties: {
                lookback_days: { type: 'number', description: 'Days of history to analyze (default 90)' },
                min_transactions: { type: 'number', description: 'Minimum transaction count to suggest a rule (default 3)' },
                min_confidence: { type: 'number', description: 'Minimum confidence 0-1 to include in results (default 0.7)' },
                exclude_existing_rules: { type: 'boolean', description: 'Skip merchants that already have a rule (default true)' },
            },
        },
    },
    {
        name: 'get_uncategorized_summary',
        description: 'Count uncategorized and needs-review transactions by month. Useful for understanding categorization backlog.',
        inputSchema: {
            type: 'object',
            properties: {
                lookback_months: { type: 'number', description: 'Months to look back (default 6)' },
            },
        },
    },
    {
        name: 'get_categorization_suggestions',
        description: 'Analyze uncategorized and needs-review transactions and suggest categories based on transaction history for the same merchant. Returns transaction ID, merchant, suggested category, confidence, and history count.',
        inputSchema: {
            type: 'object',
            properties: {
                lookback_days: { type: 'number', description: 'Days to scan for uncategorized transactions (default 90)' },
                history_days: { type: 'number', description: 'Days of history to infer categories from (default 365)' },
                min_history: { type: 'number', description: 'Minimum historical transactions required (default 2)' },
                min_confidence: { type: 'number', description: 'Minimum confidence 0-1 (default 0.6)' },
            },
        },
    },
];
function merchantName(txn) {
    return txn?.merchant?.name || txn?.plaidName || txn?.merchant?.id || 'Unknown';
}
function categoryName(txn) {
    return txn?.category?.name || '';
}
function categoryId(txn) {
    return txn?.category?.id || null;
}
async function fetchAllTransactions(startDate, endDate) {
    const pageSize = 500;
    let offset = 0;
    const all = [];
    while (true) {
        const data = await api.getTransactions({ startDate, endDate, limit: pageSize, offset });
        const results = data.allTransactions?.results || [];
        all.push(...results);
        const total = data.allTransactions?.totalCount || 0;
        offset += results.length;
        if (offset >= total || results.length === 0)
            break;
    }
    return all;
}
function subtractDays(days) {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d.toISOString().split('T')[0];
}
function subtractMonths(months) {
    const d = new Date();
    d.setMonth(d.getMonth() - months);
    d.setDate(1);
    return d.toISOString().split('T')[0];
}
async function handleIntelligenceTool(name, args) {
    try {
        switch (name) {
            case 'get_rule_candidates': {
                const lookbackDays = args.lookback_days || 90;
                const minTxns = args.min_transactions || 3;
                const minConf = args.min_confidence ?? 0.7;
                const excludeExisting = args.exclude_existing_rules !== false;
                const today = new Date().toISOString().split('T')[0];
                const startDate = subtractDays(lookbackDays);
                const [txnData, rulesData] = await Promise.all([
                    fetchAllTransactions(startDate, today),
                    excludeExisting ? api.getTransactionRules() : Promise.resolve({ transactionRules: [] }),
                ]);
                const existingMerchantPatterns = new Set();
                if (excludeExisting) {
                    const rules = rulesData.transactionRules || [];
                    for (const rule of rules) {
                        for (const c of (rule.merchantNameCriteria || [])) {
                            if (c.value)
                                existingMerchantPatterns.add(c.value.toLowerCase());
                        }
                        for (const c of (rule.merchantCriteria || [])) {
                            if (c.value)
                                existingMerchantPatterns.add(c.value.toLowerCase());
                        }
                    }
                }
                // Group transactions by merchant
                const merchantMap = new Map();
                for (const txn of txnData) {
                    const mName = merchantName(txn);
                    const cName = categoryName(txn);
                    const cId = categoryId(txn);
                    if (!cName || cName === 'Uncategorized' || !mName)
                        continue;
                    if (!merchantMap.has(mName)) {
                        merchantMap.set(mName, { categoryVotes: new Map(), merchantId: txn?.merchant?.id || null });
                    }
                    const entry = merchantMap.get(mName);
                    const existing = entry.categoryVotes.get(cName);
                    if (existing) {
                        existing.count++;
                    }
                    else {
                        entry.categoryVotes.set(cName, { id: cId, count: 1 });
                    }
                }
                const candidates = [];
                for (const [mName, entry] of merchantMap.entries()) {
                    if (excludeExisting && existingMerchantPatterns.has(mName.toLowerCase()))
                        continue;
                    let topCategory = '';
                    let topId = null;
                    let topCount = 0;
                    let totalCount = 0;
                    for (const [cName, cv] of entry.categoryVotes.entries()) {
                        totalCount += cv.count;
                        if (cv.count > topCount) {
                            topCategory = cName;
                            topId = cv.id;
                            topCount = cv.count;
                        }
                    }
                    if (totalCount < minTxns)
                        continue;
                    const confidence = topCount / totalCount;
                    if (confidence < minConf)
                        continue;
                    candidates.push({
                        merchantPattern: mName,
                        merchantId: entry.merchantId,
                        suggestedCategory: topCategory,
                        suggestedCategoryId: topId,
                        confidence: Math.round(confidence * 100) / 100,
                        transactionCount: totalCount,
                        matchingCount: topCount,
                        categoryVariety: entry.categoryVotes.size,
                    });
                }
                candidates.sort((a, b) => b.transactionCount - a.transactionCount || b.confidence - a.confidence);
                return ok({
                    analyzedPeriod: { startDate, endDate: today },
                    candidateCount: candidates.length,
                    candidates,
                });
            }
            case 'get_uncategorized_summary': {
                const lookbackMonths = args.lookback_months || 6;
                const today = new Date().toISOString().split('T')[0];
                const startDate = subtractMonths(lookbackMonths);
                const txns = await fetchAllTransactions(startDate, today);
                // Group by month
                const monthMap = new Map();
                for (const txn of txns) {
                    const month = String(txn.date || '').substring(0, 7);
                    if (!month)
                        continue;
                    if (!monthMap.has(month))
                        monthMap.set(month, { uncategorized: 0, needsReview: 0, total: 0 });
                    const entry = monthMap.get(month);
                    entry.total++;
                    if (categoryName(txn) === 'Uncategorized')
                        entry.uncategorized++;
                    if (txn.needsReview)
                        entry.needsReview++;
                }
                const months = Array.from(monthMap.entries())
                    .sort(([a], [b]) => b.localeCompare(a))
                    .map(([month, counts]) => ({ month, ...counts }));
                const totals = months.reduce((acc, m) => ({
                    uncategorized: acc.uncategorized + m.uncategorized,
                    needsReview: acc.needsReview + m.needsReview,
                    total: acc.total + m.total,
                }), { uncategorized: 0, needsReview: 0, total: 0 });
                return ok({ period: { startDate, endDate: today }, totals, byMonth: months });
            }
            case 'get_categorization_suggestions': {
                const lookbackDays = args.lookback_days || 90;
                const historyDays = args.history_days || 365;
                const minHistory = args.min_history || 2;
                const minConf = args.min_confidence ?? 0.6;
                const today = new Date().toISOString().split('T')[0];
                const recentStart = subtractDays(lookbackDays);
                const historyStart = subtractDays(historyDays);
                // Fetch recent (for uncategorized/needs-review) and full history in parallel
                const [recentTxns, historyTxns] = await Promise.all([
                    fetchAllTransactions(recentStart, today),
                    fetchAllTransactions(historyStart, today),
                ]);
                // Build category history map by merchant name
                const historyMap = new Map();
                for (const txn of historyTxns) {
                    const mName = merchantName(txn);
                    const cName = categoryName(txn);
                    const cId = categoryId(txn);
                    if (!cName || cName === 'Uncategorized' || !mName)
                        continue;
                    if (!historyMap.has(mName))
                        historyMap.set(mName, new Map());
                    const catMap = historyMap.get(mName);
                    const existing = catMap.get(cName);
                    if (existing)
                        existing.count++;
                    else
                        catMap.set(cName, { id: cId, count: 1 });
                }
                // Find targets: uncategorized or needs_review in recent window
                const targets = recentTxns.filter(txn => categoryName(txn) === 'Uncategorized' || txn.needsReview);
                const suggestions = [];
                for (const txn of targets) {
                    const mName = merchantName(txn);
                    const catMap = historyMap.get(mName);
                    if (!catMap)
                        continue;
                    let topCat = '';
                    let topId = null;
                    let topCount = 0;
                    let totalCount = 0;
                    for (const [cName, cv] of catMap.entries()) {
                        totalCount += cv.count;
                        if (cv.count > topCount) {
                            topCat = cName;
                            topId = cv.id;
                            topCount = cv.count;
                        }
                    }
                    if (totalCount < minHistory)
                        continue;
                    const confidence = topCount / totalCount;
                    if (confidence < minConf)
                        continue;
                    suggestions.push({
                        transactionId: txn.id,
                        date: txn.date,
                        merchant: mName,
                        amount: txn.amount,
                        currentCategory: categoryName(txn),
                        suggestedCategory: topCat,
                        suggestedCategoryId: topId,
                        confidence: Math.round(confidence * 100) / 100,
                        historyCount: totalCount,
                        source: txn.needsReview ? 'needs_review' : 'uncategorized',
                    });
                }
                suggestions.sort((a, b) => b.confidence - a.confidence || b.historyCount - a.historyCount);
                return ok({
                    analyzedPeriod: { recentStart, historyStart, endDate: today },
                    targetCount: targets.length,
                    suggestionCount: suggestions.length,
                    suggestions,
                });
            }
            default:
                return err(name, `Unknown tool: ${name}`);
        }
    }
    catch (e) {
        return err(name, e);
    }
}
//# sourceMappingURL=intelligence.js.map