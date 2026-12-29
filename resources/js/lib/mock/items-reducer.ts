import {
    seededItems,
    type Item,
    type ItemCategory,
    type ItemPriority,
    type ItemStatus,
} from './items';

export type ItemsState = {
    items: Item[];
    idCounter: number;
};

export type ItemInput = {
    name: string;
    description: string;
    status: ItemStatus;
    category: ItemCategory;
    priority: ItemPriority;
    owner: {
        name: string;
        email: string;
        initials?: string;
        avatarColor?: string;
    };
    dueDate: string;
};

export type ItemsAction =
    | { type: 'create'; item: ItemInput; id: string; timestamp: string }
    | {
          type: 'update';
          id: string;
          item: Partial<ItemInput>;
          timestamp: string;
      }
    | { type: 'delete'; id: string }
    | { type: 'reset' };

function initialsFromName(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

export function createItemsState(items: Item[] = seededItems): ItemsState {
    const maxId = items.reduce((max, item) => {
        const match = /^ITM-(\d+)$/.exec(item.id);
        return match ? Math.max(max, Number(match[1])) : max;
    }, 0);
    return { items, idCounter: maxId };
}

export const initialItemsState: ItemsState = createItemsState();

export function itemsReducer(
    state: ItemsState,
    action: ItemsAction,
): ItemsState {
    switch (action.type) {
        case 'create': {
            const item: Item = {
                id: action.id,
                name: action.item.name,
                description: action.item.description,
                status: action.item.status,
                category: action.item.category,
                priority: action.item.priority,
                owner: {
                    ...action.item.owner,
                    initials:
                        action.item.owner.initials ??
                        initialsFromName(action.item.owner.name),
                },
                dueDate: action.item.dueDate,
                createdAt: action.timestamp,
                updatedAt: action.timestamp,
            };
            const counter =
                Number(action.id.replace('ITM-', '')) || state.idCounter;
            return {
                ...state,
                items: [item, ...state.items],
                idCounter: Math.max(counter, state.idCounter),
            };
        }
        case 'update': {
            return {
                ...state,
                items: state.items.map((item) =>
                    item.id === action.id
                        ? {
                              ...item,
                              ...action.item,
                              owner: action.item.owner
                                  ? { ...item.owner, ...action.item.owner }
                                  : item.owner,
                              updatedAt: action.timestamp,
                          }
                        : item,
                ),
            };
        }
        case 'delete': {
            return {
                ...state,
                items: state.items.filter((item) => item.id !== action.id),
            };
        }
        case 'reset': {
            return createItemsState();
        }
        default: {
            return state;
        }
    }
}

export function nextItemId(state: ItemsState): string {
    return `ITM-${String(state.idCounter + 1).padStart(3, '0')}`;
}
