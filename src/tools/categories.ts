import * as api from '../api.js';

function ok(data: any) { return { success: true, data }; }
function err(tool: string, e: unknown) {
  return { success: false, tool, error: e instanceof Error ? e.message : String(e) };
}

export const CATEGORY_TOOLS = [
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

export async function handleCategoryTool(name: string, args: Record<string, any>): Promise<any> {
  try {
    switch (name) {
      case 'create_category': {
        const data: any = await api.createCategory({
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
        const data: any = await api.deleteCategory(args.category_id, args.move_to_category_id);
        const errors = data.deleteCategory?.errors;
        if (errors?.message || errors?.fieldErrors?.length) {
          return { success: false, errors };
        }
        return ok({ deleted: data.deleteCategory?.deleted });
      }

      case 'create_tag': {
        const data: any = await api.createTag(args.name, args.color || '#19D2A5');
        const errors = data.createTransactionTag?.errors;
        if (errors?.message) {
          return { success: false, errors };
        }
        return ok(data.createTransactionTag?.tag);
      }

      default:
        return err(name, `Unknown tool: ${name}`);
    }
  } catch (e) {
    return err(name, e);
  }
}
