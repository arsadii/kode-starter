import { z } from 'zod';

import {
    ITEM_CATEGORIES,
    ITEM_PRIORITIES,
    ITEM_STATUSES,
    type Item,
    type ItemCategory,
    type ItemPriority,
    type ItemStatus,
} from './items';

function isValidIsoDate(value: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
}

export const itemFormSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, { message: 'Name must be at least 2 characters.' })
        .max(80, { message: 'Name must be 80 characters or fewer.' }),
    description: z
        .string()
        .trim()
        .min(10, { message: 'Description must be at least 10 characters.' })
        .max(500, { message: 'Description must be 500 characters or fewer.' }),
    status: z.enum(ITEM_STATUSES),
    category: z.enum(ITEM_CATEGORIES),
    priority: z.enum(ITEM_PRIORITIES),
    ownerName: z
        .string()
        .trim()
        .min(2, { message: 'Owner name must be at least 2 characters.' })
        .max(80, { message: 'Owner name must be 80 characters or fewer.' }),
    ownerEmail: z
        .string()
        .trim()
        .email({ message: 'Enter a valid email address.' }),
    dueDate: z
        .string()
        .min(1, { message: 'Pick a due date.' })
        .refine(isValidIsoDate, { message: 'Enter a valid due date.' }),
});

export type ItemFormValues = z.infer<typeof itemFormSchema>;

export const itemStatusValues: ItemStatus[] = [...ITEM_STATUSES];
export const itemCategoryValues: ItemCategory[] = [...ITEM_CATEGORIES];
export const itemPriorityValues: ItemPriority[] = [...ITEM_PRIORITIES];

export function itemToFormValues(item?: Item | null): ItemFormValues {
    if (!item) {
        return {
            name: '',
            description: '',
            status: 'todo',
            category: 'Engineering',
            priority: 'medium',
            ownerName: '',
            ownerEmail: '',
            dueDate: new Date().toISOString().slice(0, 10),
        };
    }

    return {
        name: item.name,
        description: item.description,
        status: item.status,
        category: item.category,
        priority: item.priority,
        ownerName: item.owner.name,
        ownerEmail: item.owner.email,
        dueDate: item.dueDate,
    };
}
