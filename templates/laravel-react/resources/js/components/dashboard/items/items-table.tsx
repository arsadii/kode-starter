import * as React from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    createColumnHelper,
    createPaginatedRowModel,
    createSortedRowModel,
    flexRender,
    rowPaginationFeature,
    rowSortingFeature,
    sortFn_text,
    tableFeatures,
    useTable,
} from '@tanstack/react-table';
import { format, parseISO } from 'date-fns';
import {
    ArrowDownUp,
    ArrowUpDown,
    ChevronLeft,
    ChevronRight,
    ListFilter,
    MoreHorizontal,
    Pencil,
    Plus,
    Search,
    Trash2,
    X,
} from 'lucide-react';

import { useItems } from '@/providers/items-provider';
import {
    filterItems,
    isItemOverdue,
    priorityMeta,
    statusMeta,
    type Item,
    type ItemCategory,
    type ItemStatus,
} from '@/lib/mock/items';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { ItemFormDialog } from './item-form-dialog';
import { ItemDeleteDialog } from './item-delete-dialog';

const ALL = 'all';

const tableFeaturesConfig = tableFeatures({
    rowSortingFeature,
    rowPaginationFeature,
    sortedRowModel: createSortedRowModel(),
    paginatedRowModel: createPaginatedRowModel(),
    sortFns: { text: sortFn_text },
});

const columnHelper = createColumnHelper<typeof tableFeaturesConfig, Item>();

const tableInitialState = {
    sorting: [{ id: 'updatedAt', desc: true }],
    pagination: { pageIndex: 0, pageSize: 8 },
};

const columns = columnHelper.columns([
    columnHelper.accessor('name', {
        header: 'Name',
        sortFn: 'text',
        cell: ({ row }) => (
            <div className="flex min-w-0 flex-col gap-0.5">
                <Link
                    href={`/dashboard/items/${row.original.id}`}
                    className="truncate font-medium text-foreground underline-offset-4 hover:underline"
                    onClick={(event: React.MouseEvent) =>
                        event.stopPropagation()
                    }
                >
                    {row.original.name}
                </Link>
                <span className="max-w-56 truncate text-xs text-muted-foreground sm:max-w-72">
                    {row.original.description}
                </span>
            </div>
        ),
    }),
    columnHelper.accessor((item) => statusMeta[item.status].label, {
        id: 'status',
        header: 'Status',
        sortFn: 'text',
        cell: ({ row }) => (
            <Badge className={statusMeta[row.original.status].badgeClass}>
                {statusMeta[row.original.status].label}
            </Badge>
        ),
    }),
    columnHelper.accessor((item) => item.priority, {
        id: 'priority',
        header: 'Priority',
        sortFn: 'text',
        cell: ({ row }) => (
            <Badge className={priorityMeta[row.original.priority].badgeClass}>
                {priorityMeta[row.original.priority].label}
            </Badge>
        ),
    }),
    columnHelper.accessor((item) => item.owner.name, {
        id: 'owner',
        header: 'Owner',
        sortFn: 'text',
        cell: ({ row }) => (
            <div className="flex items-center gap-2">
                <Avatar size="sm">
                    <AvatarFallback className={row.original.owner.avatarColor}>
                        {row.original.owner.initials}
                    </AvatarFallback>
                </Avatar>
                <span className="text-sm">{row.original.owner.name}</span>
            </div>
        ),
    }),
    columnHelper.accessor('dueDate', {
        header: 'Due date',
        sortFn: 'text',
        cell: ({ row }) => {
            const item = row.original;
            const overdue = isItemOverdue(item);
            return (
                <div className="flex flex-col gap-0.5">
                    <span
                        className={
                            overdue
                                ? 'text-sm font-medium text-destructive'
                                : 'text-sm'
                        }
                    >
                        {format(parseISO(item.dueDate), 'MMM d, yyyy')}
                    </span>
                    <span
                        className={
                            overdue
                                ? 'text-xs text-destructive'
                                : 'text-xs text-muted-foreground'
                        }
                    >
                        {overdue
                            ? 'Overdue'
                            : format(parseISO(item.dueDate), 'EEEE')}
                    </span>
                </div>
            );
        },
    }),
    columnHelper.accessor((item) => item.updatedAt, {
        id: 'updatedAt',
        header: 'Updated',
        sortFn: 'text',
        cell: ({ row }) => (
            <span className="text-xs text-muted-foreground">
                {format(parseISO(row.original.updatedAt), 'MMM d, HH:mm')}
            </span>
        ),
    }),
]);

type ItemsTableProps = {
    initialStatus?: ItemStatus;
    initialCategory?: ItemCategory;
};

function SortIcon({ direction }: { direction: false | 'asc' | 'desc' }) {
    if (!direction)
        return (
            <ArrowUpDown
                className="size-3.5 text-muted-foreground"
                aria-hidden="true"
            />
        );
    if (direction === 'asc')
        return <ArrowDownUp className="size-3.5" aria-hidden="true" />;
    return <ArrowDownUp className="size-3.5 rotate-180" aria-hidden="true" />;
}

export function ItemsTable({
    initialStatus,
    initialCategory,
}: ItemsTableProps) {
    const { url } = usePage();
    const searchParams = new URLSearchParams(url.split('?')[1] ?? '');
    const { items } = useItems();
    const [search, setSearch] = React.useState('');
    const [status, setStatus] = React.useState<ItemStatus | typeof ALL>(
        initialStatus ?? ALL,
    );
    const [category, setCategory] = React.useState<ItemCategory | typeof ALL>(
        initialCategory ?? ALL,
    );
    const [formOpen, setFormOpen] = React.useState(
        searchParams.get('create') === '1',
    );
    const [editingItem, setEditingItem] = React.useState<Item | null>(null);
    const [deletingItem, setDeletingItem] = React.useState<Item | null>(null);

    const filtered = React.useMemo(
        () => filterItems(items, { search, status, category }),
        [items, search, status, category],
    );

    const table = useTable({
        features: tableFeaturesConfig,
        columns,
        data: filtered,
        initialState: tableInitialState,
    });

    React.useEffect(() => {
        table.setPageIndex(0);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search, status, category]);

    React.useEffect(() => {
        if (searchParams.get('create') === '1') {
            router.visit('/dashboard/items', { replace: true });
        }
    }, [url]);

    const hasFilters = search !== '' || status !== ALL || category !== ALL;
    const pageCount = Math.max(1, table.getPageCount());
    const pageIndex = table.state.pagination.pageIndex;
    const visibleItems = table.getRowModel().rows;

    function clearFilters() {
        setSearch('');
        setStatus(ALL);
        setCategory(ALL);
    }

    function openCreate() {
        setEditingItem(null);
        setFormOpen(true);
    }

    function openEdit(item: Item) {
        setEditingItem(item);
        setFormOpen(true);
    }

    if (items.length === 0) {
        return (
            <Empty className="border bg-card">
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <ListFilter />
                    </EmptyMedia>
                    <EmptyTitle>No items yet</EmptyTitle>
                    <EmptyDescription>
                        Create your first item to start tracking work.
                    </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                    <Button onClick={openCreate}>
                        <Plus /> New item
                    </Button>
                </EmptyContent>
                <ItemFormDialog
                    open={formOpen}
                    onOpenChange={setFormOpen}
                    item={editingItem}
                />
            </Empty>
        );
    }

    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                <div className="relative min-w-0 flex-1 sm:max-w-xs">
                    <Search
                        className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                    />
                    <Input
                        aria-label="Search items"
                        placeholder="Search items…"
                        className="pl-8"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </div>
                <Select
                    value={status}
                    onValueChange={(value) =>
                        setStatus(value as ItemStatus | typeof ALL)
                    }
                >
                    <SelectTrigger
                        className="w-full sm:w-40"
                        aria-label="Filter by status"
                    >
                        <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={ALL}>All statuses</SelectItem>
                        {(Object.keys(statusMeta) as ItemStatus[]).map(
                            (value) => (
                                <SelectItem key={value} value={value}>
                                    {statusMeta[value].label}
                                </SelectItem>
                            ),
                        )}
                    </SelectContent>
                </Select>
                <Select
                    value={category}
                    onValueChange={(value) =>
                        setCategory(value as ItemCategory | typeof ALL)
                    }
                >
                    <SelectTrigger
                        className="w-full sm:w-40"
                        aria-label="Filter by category"
                    >
                        <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={ALL}>All categories</SelectItem>
                        {(
                            [
                                'Engineering',
                                'Design',
                                'Marketing',
                                'Operations',
                                'Support',
                            ] as const
                        ).map((value) => (
                            <SelectItem key={value} value={value}>
                                {value}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                {hasFilters ? (
                    <Button variant="ghost" onClick={clearFilters}>
                        <X /> Clear
                    </Button>
                ) : null}
                <div className="sm:ml-auto">
                    <Button onClick={openCreate}>
                        <Plus /> New item
                    </Button>
                </div>
            </div>

            {filtered.length === 0 ? (
                <Empty className="border bg-card">
                    <EmptyHeader>
                        <EmptyMedia variant="icon">
                            <ListFilter />
                        </EmptyMedia>
                        <EmptyTitle>No matching items</EmptyTitle>
                        <EmptyDescription>
                            Try a different search term or clear the filters.
                        </EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                        <Button variant="outline" onClick={clearFilters}>
                            Clear filters
                        </Button>
                    </EmptyContent>
                </Empty>
            ) : (
                <>
                    <div className="overflow-hidden rounded-xl border bg-card">
                        <Table>
                            <TableHeader>
                                {table.getHeaderGroups().map((headerGroup) => (
                                    <TableRow key={headerGroup.id}>
                                        {headerGroup.headers.map((header) => {
                                            const canSort =
                                                header.column.getCanSort();
                                            return (
                                                <TableHead
                                                    key={header.id}
                                                    aria-sort={
                                                        header.column.getIsSorted() ===
                                                        'asc'
                                                            ? 'ascending'
                                                            : header.column.getIsSorted() ===
                                                                'desc'
                                                              ? 'descending'
                                                              : undefined
                                                    }
                                                >
                                                    {canSort ? (
                                                        <button
                                                            type="button"
                                                            className="flex items-center gap-1.5 text-inherit"
                                                            onClick={header.column.getToggleSortingHandler()}
                                                        >
                                                            {flexRender(
                                                                header.column
                                                                    .columnDef
                                                                    .header,
                                                                header.getContext(),
                                                            )}
                                                            <SortIcon
                                                                direction={header.column.getIsSorted()}
                                                            />
                                                        </button>
                                                    ) : (
                                                        flexRender(
                                                            header.column
                                                                .columnDef
                                                                .header,
                                                            header.getContext(),
                                                        )
                                                    )}
                                                </TableHead>
                                            );
                                        })}
                                        <TableHead className="w-10">
                                            <span className="sr-only">
                                                Actions
                                            </span>
                                        </TableHead>
                                    </TableRow>
                                ))}
                            </TableHeader>
                            <TableBody>
                                {visibleItems.map((row) => (
                                    <TableRow
                                        key={row.id}
                                        className="cursor-pointer"
                                        onClick={() =>
                                            router.visit(
                                                `/dashboard/items/${row.original.id}`,
                                            )
                                        }
                                    >
                                        {row.getAllCells().map((cell) => (
                                            <TableCell key={cell.id}>
                                                {flexRender(
                                                    cell.column.columnDef.cell,
                                                    cell.getContext(),
                                                )}
                                            </TableCell>
                                        ))}
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger
                                                    render={
                                                        <Button
                                                            variant="ghost"
                                                            size="icon-sm"
                                                            aria-label={`Actions for ${row.original.name}`}
                                                            onClick={(
                                                                event: React.MouseEvent,
                                                            ) =>
                                                                event.stopPropagation()
                                                            }
                                                        />
                                                    }
                                                >
                                                    <MoreHorizontal />
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent
                                                    align="end"
                                                    className="w-40"
                                                >
                                                    <DropdownMenuItem
                                                        onClick={(event) => {
                                                            event.stopPropagation();
                                                            router.visit(
                                                                `/dashboard/items/${row.original.id}`,
                                                            );
                                                        }}
                                                    >
                                                        View
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem
                                                        onClick={(event) => {
                                                            event.stopPropagation();
                                                            openEdit(
                                                                row.original,
                                                            );
                                                        }}
                                                    >
                                                        <Pencil /> Edit
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        variant="destructive"
                                                        onClick={(event) => {
                                                            event.stopPropagation();
                                                            setDeletingItem(
                                                                row.original,
                                                            );
                                                        }}
                                                    >
                                                        <Trash2 /> Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
                        <p className="text-sm text-muted-foreground">
                            {filtered.length} item
                            {filtered.length === 1 ? '' : 's'}
                            {hasFilters ? ' matching filters' : ''}
                        </p>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="icon-sm"
                                aria-label="Previous page"
                                onClick={() => table.previousPage()}
                                disabled={!table.getCanPreviousPage()}
                            >
                                <ChevronLeft />
                            </Button>
                            <span className="text-sm text-muted-foreground">
                                Page {pageIndex + 1} of {pageCount}
                            </span>
                            <Button
                                variant="outline"
                                size="icon-sm"
                                aria-label="Next page"
                                onClick={() => table.nextPage()}
                                disabled={!table.getCanNextPage()}
                            >
                                <ChevronRight />
                            </Button>
                        </div>
                    </div>
                </>
            )}

            <ItemFormDialog
                open={formOpen}
                onOpenChange={(open) => {
                    setFormOpen(open);
                    if (!open) setEditingItem(null);
                }}
                item={editingItem}
            />
            <ItemDeleteDialog
                open={Boolean(deletingItem)}
                onOpenChange={(open) => !open && setDeletingItem(null)}
                item={deletingItem}
            />
        </div>
    );
}
