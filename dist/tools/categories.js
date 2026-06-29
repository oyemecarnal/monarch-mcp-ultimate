"use strict";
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
exports.CATEGORY_TOOLS = void 0;
exports.handleCategoryTool = handleCategoryTool;
const api = __importStar(require("../api.js"));
function ok(data) { return { success: true, data }; }
function err(tool, e) {
    return { success: false, tool, error: e instanceof Error ? e.message : String(e) };
}
exports.CATEGORY_TOOLS = [
    {
        name: 'create_category',
        description: 'Create a new budget category within a category group.',
        inputSchema: {
            type: 'object',
            properties: {
                group_id: { type: 'string', description: 'Category group ID (use get_categories to find)' },
                name: { type: 'string', description: 'Category name' },
                icon: { type: 'string', description: 'Emoji icon (default ❓)' },
                rollover_enabled: { type: 'boolean', description: 'Enable monthly rollover' },
            },
            required: ['group_id', 'name'],
        },
    },
    {
        name: 'delete_category',
        description: 'Delete a category. Optionally move its transactions to another category.',
        inputSchema: {
            type: 'object',
            properties: {
                category_id: { type: 'string', description: 'Category ID to delete' },
                move_to_category_id: { type: 'string', description: 'ID of category to move existing transactions to' },
            },
            required: ['category_id'],
        },
    },
    {
        name: 'create_tag',
        description: 'Create a new transaction tag.',
        inputSchema: {
            type: 'object',
            properties: {
                name: { type: 'string', description: 'Tag name' },
                color: { type: 'string', description: 'Hex color code (e.g. #19D2A5)' },
            },
            required: ['name'],
        },
    },
];
async function handleCategoryTool(name, args) {
    try {
        switch (name) {
            case 'create_category': {
                const data = await api.createCategory({
                    groupId: args.group_id,
                    name: args.name,
                    icon: args.icon,
                    rolloverEnabled: args.rollover_enabled,
                });
                const errors = data.createCategory?.errors;
                if (errors?.message || errors?.fieldErrors?.length) {
                    return { success: false, errors };
                }
                return ok(data.createCategory?.category);
            }
            case 'delete_category': {
                const data = await api.deleteCategory(args.category_id, args.move_to_category_id);
                const errors = data.deleteCategory?.errors;
                if (errors?.message || errors?.fieldErrors?.length) {
                    return { success: false, errors };
                }
                return ok({ deleted: data.deleteCategory?.deleted });
            }
            case 'create_tag': {
                const data = await api.createTag(args.name, args.color || '#19D2A5');
                const errors = data.createTransactionTag?.errors;
                if (errors?.message) {
                    return { success: false, errors };
                }
                return ok(data.createTransactionTag?.tag);
            }
            default:
                return err(name, `Unknown tool: ${name}`);
        }
    }
    catch (e) {
        return err(name, e);
    }
}
//# sourceMappingURL=categories.js.map