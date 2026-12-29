import { describe, expect, it } from 'vitest';
import { itemFormSchema, itemToFormValues } from './item-schema';
import {
    createItemsState,
    initialItemsState,
    itemsReducer,
    nextItemId,
} from './items-reducer';
import { seededItems } from './items';

describe('items mock reducer', () => {
    it('seeds deterministic fixtures', () => {
        expect(seededItems.length).toBeGreaterThan(0);
        expect(initialItemsState.items[0].id).toBe('ITM-001');
    });

    it('creates, updates, and deletes items', () => {
        const createdId = nextItemId(initialItemsState);
        const input = {
            name: 'New item',
            description: 'A new item description',
            status: 'todo' as const,
            category: 'Engineering' as const,
            priority: 'medium' as const,
            owner: { name: 'Test User', email: 'test@example.com' },
            dueDate: '2026-12-31',
        };

        const created = itemsReducer(initialItemsState, {
            type: 'create',
            item: input,
            id: createdId,
            timestamp: '2026-12-29T00:00:00.000Z',
        });
        expect(created.items[0].id).toBe(createdId);
        expect(created.items).toHaveLength(initialItemsState.items.length + 1);
        expect(created.items[0].owner.initials).toBe('TU');

        const updated = itemsReducer(created, {
            type: 'update',
            id: createdId,
            item: { name: 'Updated item' },
            timestamp: '2026-12-29T01:00:00.000Z',
        });
        expect(updated.items.find((item) => item.id === createdId)?.name).toBe(
            'Updated item',
        );

        const deleted = itemsReducer(updated, {
            type: 'delete',
            id: createdId,
        });
        expect(
            deleted.items.find((item) => item.id === createdId),
        ).toBeUndefined();
    });

    it('resets to seeded fixtures', () => {
        const state = createItemsState([]);
        const reset = itemsReducer(state, { type: 'reset' });
        expect(reset.items).toHaveLength(seededItems.length);
    });
});

describe('item form schema', () => {
    it('accepts valid values and rejects invalid ones', () => {
        const valid = itemToFormValues(seededItems[0]);
        expect(itemFormSchema.safeParse(valid).success).toBe(true);
        expect(
            itemFormSchema.safeParse({
                ...valid,
                name: 'a',
                ownerEmail: 'nope',
            }).success,
        ).toBe(false);
    });
});
