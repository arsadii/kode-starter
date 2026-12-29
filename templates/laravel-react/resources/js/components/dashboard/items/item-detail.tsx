import * as React from 'react';
import { Link, router } from '@inertiajs/react';
import { format, parseISO } from 'date-fns';
import {
    AlertTriangle,
    ArrowLeft,
    CalendarDays,
    Pencil,
    Trash2,
    UserRound,
} from 'lucide-react';

import { useItems } from '@/providers/items-provider';
import { isItemOverdue, priorityMeta, statusMeta } from '@/lib/mock/items';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Empty,
    EmptyContent,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
} from '@/components/ui/empty';
import { ItemFormDialog } from './item-form-dialog';
import { ItemDeleteDialog } from './item-delete-dialog';

export function ItemDetail({ id }: { id: string }) {
    const { getItem } = useItems();
    const decodedId = id ? decodeURIComponent(id) : '';
    const item = decodedId ? getItem(decodedId) : undefined;
    const [editOpen, setEditOpen] = React.useState(false);
    const [deleteOpen, setDeleteOpen] = React.useState(false);

    if (!item) {
        return (
            <Empty className="border bg-card">
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <AlertTriangle />
                    </EmptyMedia>
                    <EmptyTitle>Item not found</EmptyTitle>
                    <EmptyDescription>
                        This item may have been deleted, or the link is
                        incorrect.
                    </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                    <Button
                        nativeButton={false}
                        render={<Link href="/dashboard/items" />}
                        variant="outline"
                    >
                        <ArrowLeft /> Back to items
                    </Button>
                </EmptyContent>
            </Empty>
        );
    }

    const overdue = isItemOverdue(item);

    return (
        <div className="flex flex-col gap-6">
            <div>
                <Button
                    variant="ghost"
                    size="sm"
                    nativeButton={false}
                    render={<Link href="/dashboard/items" />}
                >
                    <ArrowLeft /> Items
                </Button>
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 flex-col gap-2">
                    <h1 className="text-2xl font-semibold tracking-tight break-words">
                        {item.name}
                    </h1>
                    <div className="flex flex-wrap items-center gap-2">
                        <Badge className={statusMeta[item.status].badgeClass}>
                            {statusMeta[item.status].label}
                        </Badge>
                        <Badge
                            className={priorityMeta[item.priority].badgeClass}
                        >
                            {priorityMeta[item.priority].label}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                            {item.category}
                        </span>
                    </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                    <Button variant="outline" onClick={() => setEditOpen(true)}>
                        <Pencil /> Edit
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={() => setDeleteOpen(true)}
                    >
                        <Trash2 /> Delete
                    </Button>
                </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Description</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground">
                            {item.description}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Details</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <dl className="flex flex-col gap-4">
                            <div className="flex items-start gap-3">
                                <UserRound
                                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                                    aria-hidden="true"
                                />
                                <div className="min-w-0">
                                    <dt className="text-xs text-muted-foreground">
                                        Owner
                                    </dt>
                                    <dd className="flex items-center gap-2">
                                        <Avatar size="sm">
                                            <AvatarFallback
                                                className={
                                                    item.owner.avatarColor
                                                }
                                            >
                                                {item.owner.initials}
                                            </AvatarFallback>
                                        </Avatar>
                                        <span className="flex min-w-0 flex-col">
                                            <span className="truncate text-sm">
                                                {item.owner.name}
                                            </span>
                                            <span className="truncate text-xs text-muted-foreground">
                                                {item.owner.email}
                                            </span>
                                        </span>
                                    </dd>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <CalendarDays
                                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                                    aria-hidden="true"
                                />
                                <div>
                                    <dt className="text-xs text-muted-foreground">
                                        Due date
                                    </dt>
                                    <dd
                                        className={
                                            overdue
                                                ? 'text-sm font-medium text-destructive'
                                                : 'text-sm'
                                        }
                                    >
                                        {format(
                                            parseISO(item.dueDate),
                                            'EEEE, MMMM d, yyyy',
                                        )}
                                        {overdue ? ' · Overdue' : ''}
                                    </dd>
                                </div>
                            </div>
                            <div>
                                <dt className="text-xs text-muted-foreground">
                                    Created
                                </dt>
                                <dd className="text-sm">
                                    {format(
                                        parseISO(item.createdAt),
                                        'MMM d, yyyy · HH:mm',
                                    )}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-muted-foreground">
                                    Updated
                                </dt>
                                <dd className="text-sm">
                                    {format(
                                        parseISO(item.updatedAt),
                                        'MMM d, yyyy · HH:mm',
                                    )}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs text-muted-foreground">
                                    Item ID
                                </dt>
                                <dd className="font-mono text-xs">{item.id}</dd>
                            </div>
                        </dl>
                    </CardContent>
                </Card>
            </div>

            <ItemFormDialog
                open={editOpen}
                onOpenChange={setEditOpen}
                item={item}
            />
            <ItemDeleteDialog
                open={deleteOpen}
                onOpenChange={setDeleteOpen}
                item={item}
                onDeleted={() => router.visit('/dashboard/items')}
            />
        </div>
    );
}
