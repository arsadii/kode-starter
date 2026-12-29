import * as React from 'react';
import { Link } from '@inertiajs/react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { format, parseISO, subDays } from 'date-fns';
import {
    ArrowRight,
    CalendarClock,
    CheckCircle2,
    Clock3,
    ListChecks,
    Settings2,
    UserPlus,
} from 'lucide-react';
import { toast } from 'sonner';

import { useItems } from '@/providers/items-provider';
import {
    getItemStats,
    getRecentItems,
    isItemOverdue,
    priorityMeta,
    statusMeta,
} from '@/lib/mock/items';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
    type ChartConfig,
} from '@/components/ui/chart';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

const chartConfig = {
    created: {
        label: 'Created',
        color: 'var(--chart-2)',
    },
    completed: {
        label: 'Completed',
        color: 'var(--chart-4)',
    },
} satisfies ChartConfig;

const CHART_DAYS = 30;
const CHART_END = new Date('2026-12-02T00:00:00');

function buildChartData() {
    return Array.from({ length: CHART_DAYS }, (_, index) => {
        const date = subDays(CHART_END, CHART_DAYS - 1 - index);
        const wave = (index * 7 + 3) % 5;
        const created = 2 + ((index * 3 + 1) % 4) + (wave > 3 ? 2 : 0);
        const completed = 1 + ((index * 5 + 2) % 4) + (index % 9 === 0 ? 2 : 0);
        return {
            date: format(date, 'yyyy-MM-dd'),
            label: format(date, 'MMM d'),
            created,
            completed,
        };
    });
}

const chartData = buildChartData();

export function DashboardOverview() {
    const { items } = useItems();
    const stats = getItemStats(items);
    const recent = getRecentItems(items, 5);
    const completionRate =
        stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;
    const activeCount = items.filter(
        (item) =>
            item.status === 'todo' ||
            item.status === 'in_progress' ||
            item.status === 'in_review',
    ).length;
    const blockedCount = items.filter(
        (item) => item.status === 'blocked',
    ).length;
    const dueThisWeek = items.filter((item) => {
        if (item.status === 'done') return false;
        const due = parseISO(item.dueDate);
        const today = new Date('2026-12-02T00:00:00');
        const diff = due.getTime() - today.getTime();
        return diff >= 0 && diff <= 7 * 24 * 60 * 60 * 1000;
    }).length;

    const kpis = [
        {
            label: 'Total items',
            value: stats.total,
            hint: `${activeCount} active · ${blockedCount} blocked`,
            icon: ListChecks,
        },
        {
            label: 'In progress',
            value: stats.inProgress,
            hint: 'Including items in review',
            icon: Clock3,
        },
        {
            label: 'Completed',
            value: stats.completed,
            hint: `${completionRate}% completion rate`,
            icon: CheckCircle2,
        },
        {
            label: 'Overdue',
            value: stats.overdue,
            hint: `${dueThisWeek} due in the next 7 days`,
            icon: CalendarClock,
        },
    ];

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl font-semibold tracking-tight">
                    Overview
                </h1>
                <p className="text-sm text-muted-foreground">
                    A live snapshot of the workspace. Data is mocked and resets
                    on reload.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {kpis.map((kpi) => {
                    const Icon = kpi.icon;
                    return (
                        <Card key={kpi.label} size="sm">
                            <CardHeader>
                                <CardDescription>{kpi.label}</CardDescription>
                                <CardTitle className="text-2xl tabular-nums">
                                    {kpi.value}
                                </CardTitle>
                                <CardAction>
                                    <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                                        <Icon
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                </CardAction>
                            </CardHeader>
                            <CardContent>
                                <p className="text-xs text-muted-foreground">
                                    {kpi.hint}
                                </p>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Item activity</CardTitle>
                        <CardDescription>
                            Created and completed items over the last 30 days.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ChartContainer
                            config={chartConfig}
                            className="aspect-auto h-[240px] w-full"
                        >
                            <AreaChart
                                data={chartData}
                                margin={{
                                    left: 0,
                                    right: 8,
                                    top: 8,
                                    bottom: 0,
                                }}
                            >
                                <defs>
                                    <linearGradient
                                        id="fill-created"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="5%"
                                            stopColor="var(--color-created)"
                                            stopOpacity={0.35}
                                        />
                                        <stop
                                            offset="95%"
                                            stopColor="var(--color-created)"
                                            stopOpacity={0.02}
                                        />
                                    </linearGradient>
                                    <linearGradient
                                        id="fill-completed"
                                        x1="0"
                                        y1="0"
                                        x2="0"
                                        y2="1"
                                    >
                                        <stop
                                            offset="5%"
                                            stopColor="var(--color-completed)"
                                            stopOpacity={0.35}
                                        />
                                        <stop
                                            offset="95%"
                                            stopColor="var(--color-completed)"
                                            stopOpacity={0.02}
                                        />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid vertical={false} />
                                <XAxis
                                    dataKey="label"
                                    tickLine={false}
                                    axisLine={false}
                                    tickMargin={8}
                                    minTickGap={24}
                                    tick={{ fontSize: 11 }}
                                />
                                <YAxis
                                    width={24}
                                    tickLine={false}
                                    axisLine={false}
                                    tickMargin={4}
                                    allowDecimals={false}
                                    tick={{ fontSize: 11 }}
                                />
                                <ChartTooltip
                                    cursor={false}
                                    content={
                                        <ChartTooltipContent indicator="dot" />
                                    }
                                />
                                <Area
                                    type="monotone"
                                    dataKey="created"
                                    stroke="var(--color-created)"
                                    fill="url(#fill-created)"
                                    strokeWidth={2}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="completed"
                                    stroke="var(--color-completed)"
                                    fill="url(#fill-completed)"
                                    strokeWidth={2}
                                />
                            </AreaChart>
                        </ChartContainer>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Quick actions</CardTitle>
                        <CardDescription>
                            Common things to do next.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-2">
                        <Button
                            className="justify-start"
                            nativeButton={false}
                            render={<Link href="/dashboard/items?create=1" />}
                        >
                            <ListChecks /> Create item
                        </Button>
                        <Button
                            variant="outline"
                            className="justify-start"
                            onClick={() =>
                                toast.info(
                                    'Invites are mocked in this starter.',
                                )
                            }
                        >
                            <UserPlus /> Invite teammate
                        </Button>
                        <Button
                            variant="outline"
                            className="justify-start"
                            nativeButton={false}
                            render={<Link href="/settings/profile" />}
                        >
                            <Settings2 /> View settings
                        </Button>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Recent items</CardTitle>
                    <CardDescription>
                        The five most recently updated items.
                    </CardDescription>
                    <CardAction>
                        <Button
                            variant="ghost"
                            size="sm"
                            nativeButton={false}
                            render={<Link href="/dashboard/items" />}
                        >
                            View all <ArrowRight />
                        </Button>
                    </CardAction>
                </CardHeader>
                <CardContent className="px-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="pl-4">Name</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="hidden sm:table-cell">
                                    Priority
                                </TableHead>
                                <TableHead className="hidden md:table-cell">
                                    Owner
                                </TableHead>
                                <TableHead className="pr-4">Due</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {recent.map((item) => {
                                const overdue = isItemOverdue(item);
                                return (
                                    <TableRow key={item.id}>
                                        <TableCell className="max-w-52 pl-4 sm:max-w-72">
                                            <Link
                                                href={`/dashboard/items/${item.id}`}
                                                className="block truncate font-medium underline-offset-4 hover:underline"
                                            >
                                                {item.name}
                                            </Link>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                className={
                                                    statusMeta[item.status]
                                                        .badgeClass
                                                }
                                            >
                                                {statusMeta[item.status].label}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="hidden sm:table-cell">
                                            <Badge
                                                className={
                                                    priorityMeta[item.priority]
                                                        .badgeClass
                                                }
                                            >
                                                {
                                                    priorityMeta[item.priority]
                                                        .label
                                                }
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="hidden md:table-cell">
                                            <span className="text-sm">
                                                {item.owner.name}
                                            </span>
                                        </TableCell>
                                        <TableCell className="pr-4">
                                            <span
                                                className={
                                                    overdue
                                                        ? 'text-sm text-destructive'
                                                        : 'text-sm text-muted-foreground'
                                                }
                                            >
                                                {format(
                                                    parseISO(item.dueDate),
                                                    'MMM d',
                                                )}
                                            </span>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
