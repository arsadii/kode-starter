import * as React from 'react';

import type { Item } from '@/lib/mock/items';
import {
    initialItemsState,
    itemsReducer,
    nextItemId,
    type ItemInput,
    type ItemsState,
} from '@/lib/mock/items-reducer';

type ItemsContextValue = ItemsState & {
    items: Item[];
    getItem: (id: string) => Item | undefined;
    createItem: (input: ItemInput) => Item;
    updateItem: (id: string, input: Partial<ItemInput>) => void;
    deleteItem: (id: string) => void;
    resetItems: () => void;
};

const ItemsContext = React.createContext<ItemsContextValue | null>(null);

export function ItemsProvider({ children }: { children: React.ReactNode }) {
    const [state, dispatch] = React.useReducer(itemsReducer, initialItemsState);

    const getItem = React.useCallback(
        (id: string) => state.items.find((item) => item.id === id),
        [state.items],
    );

    const createItem = React.useCallback(
        (input: ItemInput) => {
            const id = nextItemId(state);
            const timestamp = new Date().toISOString();
            const item: Item = {
                id,
                ...input,
                owner: {
                    ...input.owner,
                    initials:
                        input.owner.initials ??
                        input.owner.name
                            .split(/\s+/)
                            .filter(Boolean)
                            .slice(0, 2)
                            .map((part) => part[0]?.toUpperCase() ?? '')
                            .join(''),
                },
                createdAt: timestamp,
                updatedAt: timestamp,
            };
            dispatch({ type: 'create', item: input, id, timestamp });
            return item;
        },
        [state],
    );

    const updateItem = React.useCallback(
        (id: string, input: Partial<ItemInput>) => {
            dispatch({
                type: 'update',
                id,
                item: input,
                timestamp: new Date().toISOString(),
            });
        },
        [],
    );

    const deleteItem = React.useCallback((id: string) => {
        dispatch({ type: 'delete', id });
    }, []);

    const resetItems = React.useCallback(() => {
        dispatch({ type: 'reset' });
    }, []);

    const value = React.useMemo<ItemsContextValue>(
        () => ({
            ...state,
            getItem,
            createItem,
            updateItem,
            deleteItem,
            resetItems,
        }),
        [state, getItem, createItem, updateItem, deleteItem, resetItems],
    );

    return (
        <ItemsContext.Provider value={value}>{children}</ItemsContext.Provider>
    );
}

export function useItems(): ItemsContextValue {
    const context = React.useContext(ItemsContext);
    if (!context) {
        throw new Error('useItems must be used within an ItemsProvider');
    }
    return context;
}
