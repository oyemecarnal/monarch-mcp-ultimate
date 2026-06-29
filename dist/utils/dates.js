"use strict";
/**
 * Natural language date parsing utility.
 * Supports: "today", "yesterday", "this month", "last month", "this year",
 * "last year", "30 days ago", "6 months ago", "1 year ago", and YYYY-MM-DD passthrough.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseFlexibleDate = parseFlexibleDate;
exports.endOfMonth = endOfMonth;
function parseFlexibleDate(input) {
    if (!input)
        throw new Error('Date input cannot be empty');
    const normalized = input.toLowerCase().trim();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (normalized === 'today' || normalized === 'now') {
        return toISO(today);
    }
    if (normalized === 'yesterday') {
        const d = new Date(today);
        d.setDate(d.getDate() - 1);
        return toISO(d);
    }
    if (normalized === 'this month' || normalized === 'current month') {
        return `${today.getFullYear()}-${pad(today.getMonth() + 1)}-01`;
    }
    if (normalized === 'last month' || normalized === 'previous month') {
        const d = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        return toISO(d);
    }
    if (normalized === 'this year' || normalized === 'current year') {
        return `${today.getFullYear()}-01-01`;
    }
    if (normalized === 'last year' || normalized === 'previous year') {
        return `${today.getFullYear() - 1}-01-01`;
    }
    if (normalized === 'last week') {
        const d = new Date(today);
        d.setDate(d.getDate() - 7);
        return toISO(d);
    }
    if (normalized === 'this week') {
        const d = new Date(today);
        const dayOfWeek = d.getDay();
        const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // Monday start
        d.setDate(d.getDate() + diff);
        return toISO(d);
    }
    // "N days/weeks/months/years ago"
    const relMatch = normalized.match(/^(\d+)\s+(days?|weeks?|months?|years?)\s+ago$/);
    if (relMatch) {
        const amount = parseInt(relMatch[1], 10);
        const unit = relMatch[2].replace(/s$/, '');
        const d = new Date(today);
        if (unit === 'day')
            d.setDate(d.getDate() - amount);
        else if (unit === 'week')
            d.setDate(d.getDate() - amount * 7);
        else if (unit === 'month')
            d.setMonth(d.getMonth() - amount);
        else if (unit === 'year')
            d.setFullYear(d.getFullYear() - amount);
        return toISO(d);
    }
    // YYYY-MM-DD passthrough / standard date string
    const parsed = new Date(input);
    if (!isNaN(parsed.getTime())) {
        // Force to local midnight to avoid timezone drift
        const parts = input.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (parts)
            return input; // already ISO
        return toISO(parsed);
    }
    throw new Error(`Could not parse date '${input}'. Try: today, yesterday, last month, this year, 30 days ago, or YYYY-MM-DD.`);
}
/** End-of-month for a YYYY-MM-DD start date */
function endOfMonth(startDate) {
    const d = new Date(startDate);
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    return toISO(end);
}
function toISO(d) {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function pad(n) {
    return String(n).padStart(2, '0');
}
//# sourceMappingURL=dates.js.map