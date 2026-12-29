export const ITEM_STATUSES = [
    'todo',
    'in_progress',
    'in_review',
    'done',
    'blocked',
] as const;
export type ItemStatus = (typeof ITEM_STATUSES)[number];

export const ITEM_PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const;
export type ItemPriority = (typeof ITEM_PRIORITIES)[number];

export const ITEM_CATEGORIES = [
    'Engineering',
    'Design',
    'Marketing',
    'Operations',
    'Support',
] as const;
export type ItemCategory = (typeof ITEM_CATEGORIES)[number];

export type ItemOwner = {
    name: string;
    email: string;
    initials?: string;
    avatarColor?: string;
};

export type Item = {
    id: string;
    name: string;
    description: string;
    status: ItemStatus;
    category: ItemCategory;
    priority: ItemPriority;
    owner: ItemOwner;
    dueDate: string;
    createdAt: string;
    updatedAt: string;
};

export type ItemFilters = {
    search?: string;
    status?: ItemStatus | 'all';
    category?: ItemCategory | 'all';
};

export type ItemStats = {
    total: number;
    inProgress: number;
    completed: number;
    overdue: number;
};

export type StatusMeta = {
    label: string;
    badgeClass: string;
};

export type PriorityMeta = {
    label: string;
    badgeClass: string;
};

export const statusMeta: Record<ItemStatus, StatusMeta> = {
    todo: {
        label: 'To do',
        badgeClass: 'border-transparent bg-muted text-muted-foreground',
    },
    in_progress: {
        label: 'In progress',
        badgeClass: 'border-transparent bg-primary/10 text-primary',
    },
    in_review: {
        label: 'In review',
        badgeClass: 'border-transparent bg-secondary text-secondary-foreground',
    },
    done: {
        label: 'Done',
        badgeClass:
            'border-transparent bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    },
    blocked: {
        label: 'Blocked',
        badgeClass: 'border-transparent bg-destructive/10 text-destructive',
    },
};

export const priorityMeta: Record<ItemPriority, PriorityMeta> = {
    low: {
        label: 'Low',
        badgeClass: 'border-transparent bg-muted text-muted-foreground',
    },
    medium: {
        label: 'Medium',
        badgeClass: 'border-transparent bg-secondary text-secondary-foreground',
    },
    high: {
        label: 'High',
        badgeClass:
            'border-transparent bg-amber-500/10 text-amber-700 dark:text-amber-400',
    },
    urgent: {
        label: 'Urgent',
        badgeClass: 'border-transparent bg-destructive/10 text-destructive',
    },
};

export const itemOwners: ItemOwner[] = [
    {
        name: 'Maya Chen',
        email: 'maya@example.com',
        initials: 'MC',
        avatarColor: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
    },
    {
        name: 'Tomas Rivera',
        email: 'tomas@example.com',
        initials: 'TR',
        avatarColor: 'bg-violet-500/15 text-violet-700 dark:text-violet-300',
    },
    {
        name: 'Priya Nair',
        email: 'priya@example.com',
        initials: 'PN',
        avatarColor: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
    },
    {
        name: 'Alex Morgan',
        email: 'alex@example.com',
        initials: 'AM',
        avatarColor: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    },
    {
        name: 'Jordan Lee',
        email: 'jordan@example.com',
        initials: 'JL',
        avatarColor: 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
    },
];

const [maya, tomas, priya, alex, jordan] = itemOwners;

type ItemSeed = {
    name: string;
    description: string;
    status: ItemStatus;
    category: ItemCategory;
    priority: ItemPriority;
    owner: ItemOwner;
    dueDate: string;
    createdAt: string;
    updatedAt: string;
};

const seeds: ItemSeed[] = [
    {
        name: 'Ship onboarding checklist v2',
        description:
            'Publish the revised activation checklist and share it with support.',
        status: 'in_progress',
        category: 'Operations',
        priority: 'high',
        owner: maya,
        dueDate: '2026-12-04',
        createdAt: '2026-11-12T09:00:00.000Z',
        updatedAt: '2026-12-01T14:20:00.000Z',
    },
    {
        name: 'Refresh pricing page copy',
        description:
            'Rewrite plan descriptions to match the new packaging and value metrics.',
        status: 'in_review',
        category: 'Marketing',
        priority: 'medium',
        owner: jordan,
        dueDate: '2026-12-06',
        createdAt: '2026-11-16T10:15:00.000Z',
        updatedAt: '2026-11-30T16:45:00.000Z',
    },
    {
        name: 'Fix flaky signup e2e test',
        description:
            'Stabilize the registration flow test by waiting for the Clerk redirect.',
        status: 'blocked',
        category: 'Engineering',
        priority: 'urgent',
        owner: tomas,
        dueDate: '2026-11-29',
        createdAt: '2026-11-08T08:30:00.000Z',
        updatedAt: '2026-12-01T09:10:00.000Z',
    },
    {
        name: 'Audit dashboard color tokens',
        description:
            'Check every dashboard surface for semantic token usage in both themes.',
        status: 'done',
        category: 'Design',
        priority: 'low',
        owner: priya,
        dueDate: '2026-11-24',
        createdAt: '2026-11-02T11:00:00.000Z',
        updatedAt: '2026-11-23T15:00:00.000Z',
    },
    {
        name: 'Draft Q1 support playbook',
        description:
            'Collect top escalation paths and document response templates for the team.',
        status: 'todo',
        category: 'Support',
        priority: 'medium',
        owner: alex,
        dueDate: '2026-12-18',
        createdAt: '2026-11-20T13:30:00.000Z',
        updatedAt: '2026-11-28T10:05:00.000Z',
    },
    {
        name: 'Migrate chart tooltips to Base UI',
        description:
            'Replace legacy tooltip wrappers and verify keyboard access on the overview chart.',
        status: 'in_progress',
        category: 'Engineering',
        priority: 'high',
        owner: tomas,
        dueDate: '2026-12-09',
        createdAt: '2026-11-18T09:45:00.000Z',
        updatedAt: '2026-12-02T08:15:00.000Z',
    },
    {
        name: 'Publish customer story: Northwind',
        description:
            'Get final approval on quotes and schedule the co-marketing announcement.',
        status: 'in_review',
        category: 'Marketing',
        priority: 'medium',
        owner: jordan,
        dueDate: '2026-12-12',
        createdAt: '2026-11-21T12:00:00.000Z',
        updatedAt: '2026-11-29T17:30:00.000Z',
    },
    {
        name: 'Reduce cold-start latency',
        description:
            'Profile the initial dashboard render and trim unused client bundles.',
        status: 'todo',
        category: 'Engineering',
        priority: 'urgent',
        owner: maya,
        dueDate: '2026-11-30',
        createdAt: '2026-11-10T07:45:00.000Z',
        updatedAt: '2026-11-27T11:20:00.000Z',
    },
    {
        name: 'Design empty states for Items',
        description:
            'Cover first-run, filtered, and deleted-all states with clear next actions.',
        status: 'done',
        category: 'Design',
        priority: 'low',
        owner: priya,
        dueDate: '2026-11-22',
        createdAt: '2026-11-05T14:00:00.000Z',
        updatedAt: '2026-11-21T09:40:00.000Z',
    },
    {
        name: 'Triage November bug reports',
        description:
            'Group incoming reports by theme and route high-impact issues to owners.',
        status: 'in_progress',
        category: 'Support',
        priority: 'high',
        owner: alex,
        dueDate: '2026-12-03',
        createdAt: '2026-11-14T16:10:00.000Z',
        updatedAt: '2026-12-01T18:00:00.000Z',
    },
    {
        name: 'Update invite email template',
        description:
            'Add the new product screenshot and clarify the expiration window.',
        status: 'todo',
        category: 'Marketing',
        priority: 'low',
        owner: jordan,
        dueDate: '2026-12-20',
        createdAt: '2026-11-23T10:30:00.000Z',
        updatedAt: '2026-11-26T13:15:00.000Z',
    },
    {
        name: 'Add keyboard shortcuts to sidebar',
        description:
            'Wire the documented cmd/ctrl+B shortcut and verify screen reader labels.',
        status: 'in_review',
        category: 'Engineering',
        priority: 'medium',
        owner: tomas,
        dueDate: '2026-12-08',
        createdAt: '2026-11-19T08:20:00.000Z',
        updatedAt: '2026-11-30T12:00:00.000Z',
    },
    {
        name: 'Prepare weekly metrics snapshot',
        description:
            'Share activation, retention, and support volume trends with the team.',
        status: 'done',
        category: 'Operations',
        priority: 'medium',
        owner: maya,
        dueDate: '2026-11-27',
        createdAt: '2026-11-09T15:30:00.000Z',
        updatedAt: '2026-11-26T17:00:00.000Z',
    },
    {
        name: 'Rework item detail information hierarchy',
        description:
            'Make status, priority, and due date scannable without crowding the description.',
        status: 'in_progress',
        category: 'Design',
        priority: 'high',
        owner: priya,
        dueDate: '2026-12-11',
        createdAt: '2026-11-22T09:00:00.000Z',
        updatedAt: '2026-12-01T11:35:00.000Z',
    },
    {
        name: 'Clean up stale webhook endpoints',
        description:
            'Remove deprecated endpoints and document the replacement payload shapes.',
        status: 'blocked',
        category: 'Engineering',
        priority: 'urgent',
        owner: tomas,
        dueDate: '2026-11-28',
        createdAt: '2026-11-01T10:00:00.000Z',
        updatedAt: '2026-11-30T08:50:00.000Z',
    },
    {
        name: 'Schedule design system office hours',
        description:
            'Open a weekly slot for teams to bring questions about tokens and patterns.',
        status: 'todo',
        category: 'Design',
        priority: 'low',
        owner: priya,
        dueDate: '2026-12-15',
        createdAt: '2026-11-25T13:00:00.000Z',
        updatedAt: '2026-11-29T14:10:00.000Z',
    },
    {
        name: 'Localize settlement receipts',
        description:
            'Review translated templates with the finance team before the next release.',
        status: 'in_review',
        category: 'Operations',
        priority: 'medium',
        owner: alex,
        dueDate: '2026-12-14',
        createdAt: '2026-11-17T11:20:00.000Z',
        updatedAt: '2026-12-02T09:30:00.000Z',
    },
    {
        name: 'Draft battlecard for competitor X',
        description:
            'Summarize positioning, common objections, and proof points for sales.',
        status: 'todo',
        category: 'Marketing',
        priority: 'high',
        owner: jordan,
        dueDate: '2026-12-05',
        createdAt: '2026-11-26T09:15:00.000Z',
        updatedAt: '2026-11-28T16:25:00.000Z',
    },
    {
        name: 'Close out accessibility checklist',
        description:
            'Verify focus states, labels, and contrast across the dashboard shell.',
        status: 'done',
        category: 'Engineering',
        priority: 'high',
        owner: maya,
        dueDate: '2026-11-25',
        createdAt: '2026-11-06T08:00:00.000Z',
        updatedAt: '2026-11-24T15:20:00.000Z',
    },
    {
        name: 'Publish help center search guide',
        description:
            'Explain filters and saved searches with short screenshots for each step.',
        status: 'in_progress',
        category: 'Support',
        priority: 'low',
        owner: alex,
        dueDate: '2026-12-10',
        createdAt: '2026-11-13T12:45:00.000Z',
        updatedAt: '2026-11-30T10:40:00.000Z',
    },
    {
        name: 'Consolidate vendor invoices',
        description:
            'Match outstanding invoices to purchase orders and flag duplicates.',
        status: 'todo',
        category: 'Operations',
        priority: 'medium',
        owner: maya,
        dueDate: '2026-12-19',
        createdAt: '2026-11-27T14:30:00.000Z',
        updatedAt: '2026-11-29T09:05:00.000Z',
    },
    {
        name: 'Review mobile table overflow',
        description:
            'Check 375px layouts for horizontal scroll and tighten the actions column.',
        status: 'in_review',
        category: 'Design',
        priority: 'urgent',
        owner: priya,
        dueDate: '2026-12-01',
        createdAt: '2026-11-24T10:20:00.000Z',
        updatedAt: '2026-12-01T16:10:00.000Z',
    },
    {
        name: 'Archive resolved escalation threads',
        description:
            'Move closed threads out of the active queue and note follow-up owners.',
        status: 'done',
        category: 'Support',
        priority: 'low',
        owner: jordan,
        dueDate: '2026-11-23',
        createdAt: '2026-11-03T09:40:00.000Z',
        updatedAt: '2026-11-22T11:00:00.000Z',
    },
    {
        name: 'Add filter persistence to Items',
        description:
            'Keep search and filter selections through detail navigation in this session.',
        status: 'blocked',
        category: 'Engineering',
        priority: 'high',
        owner: tomas,
        dueDate: '2026-11-30',
        createdAt: '2026-11-15T13:10:00.000Z',
        updatedAt: '2026-12-01T17:45:00.000Z',
    },
];

export const seededItems: Item[] = seeds.map((seed, index) => ({
    ...seed,
    id: `ITM-${String(index + 1).padStart(3, '0')}`,
}));

export function isItemOverdue(item: Item, now: Date = new Date()): boolean {
    if (item.status === 'done') return false;
    const due = new Date(`${item.dueDate}T23:59:59`);
    return due.getTime() < now.getTime();
}

export function filterItems(items: Item[], filters: ItemFilters = {}): Item[] {
    const search = filters.search?.trim().toLowerCase() ?? '';
    const status =
        filters.status && filters.status !== 'all' ? filters.status : undefined;
    const category =
        filters.category && filters.category !== 'all'
            ? filters.category
            : undefined;

    return items.filter((item) => {
        if (status && item.status !== status) return false;
        if (category && item.category !== category) return false;
        if (!search) return true;
        return [
            item.name,
            item.description,
            item.owner.name,
            item.owner.email,
            item.id,
        ]
            .join(' ')
            .toLowerCase()
            .includes(search);
    });
}

export function sortItems(
    items: Item[],
    sortBy: keyof Item = 'updatedAt',
    direction: 'asc' | 'desc' = 'desc',
): Item[] {
    const factor = direction === 'asc' ? 1 : -1;
    return [...items].sort((a, b) => {
        let comparison: number;
        if (sortBy === 'owner') {
            comparison = a.owner.name.localeCompare(b.owner.name);
        } else {
            const aValue = String(a[sortBy] ?? '');
            const bValue = String(b[sortBy] ?? '');
            comparison = aValue.localeCompare(bValue);
        }
        return comparison * factor;
    });
}

export function getItemStats(items: Item[], now: Date = new Date()): ItemStats {
    return {
        total: items.length,
        inProgress: items.filter(
            (item) =>
                item.status === 'in_progress' || item.status === 'in_review',
        ).length,
        completed: items.filter((item) => item.status === 'done').length,
        overdue: items.filter((item) => isItemOverdue(item, now)).length,
    };
}

export function getRecentItems(items: Item[], count = 5): Item[] {
    return sortItems(items, 'updatedAt', 'desc').slice(0, count);
}

export function paginateItems(
    items: Item[],
    pageIndex: number,
    pageSize: number,
): Item[] {
    const start = Math.max(0, pageIndex) * pageSize;
    return items.slice(start, start + pageSize);
}
