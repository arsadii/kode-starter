import {
    ArrowUpRight,
    BarChart3,
    CreditCard,
    MoreHorizontal,
    TrendingUp,
    Users,
} from 'lucide-react';
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';

import {
    Avatar,
    AvatarBadge,
    AvatarFallback,
    AvatarGroup,
    AvatarGroupCount,
} from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    type ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import { Separator } from '@/components/ui/separator';
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';

import { ComponentSection, DemoRow, Example, ExampleGrid } from './section';

const members = [
    {
        name: 'Ada Lovelace',
        email: 'ada@acme.dev',
        role: 'Design lead',
        status: 'Active',
        initials: 'AL',
    },
    {
        name: 'Grace Hopper',
        email: 'grace@acme.dev',
        role: 'Engineering',
        status: 'Active',
        initials: 'GH',
    },
    {
        name: 'Alan Turing',
        email: 'alan@acme.dev',
        role: 'Research',
        status: 'Invited',
        initials: 'AT',
    },
    {
        name: 'Katherine Johnson',
        email: 'katherine@acme.dev',
        role: 'Operations',
        status: 'Away',
        initials: 'KJ',
    },
] as const;

const chartData = [
    { month: 'Jul', revenue: 4200, expenses: 2600 },
    { month: 'Aug', revenue: 5100, expenses: 2900 },
    { month: 'Sep', revenue: 4800, expenses: 3100 },
    { month: 'Oct', revenue: 6400, expenses: 3300 },
    { month: 'Nov', revenue: 7200, expenses: 3600 },
    { month: 'Dec', revenue: 8100, expenses: 3900 },
];

const chartConfig = {
    revenue: { label: 'Revenue', color: 'var(--chart-2)' },
    expenses: { label: 'Expenses', color: 'var(--chart-4)' },
} satisfies ChartConfig;

const stats = [
    {
        label: 'Active users',
        value: '12,480',
        change: '+18.2%',
        icon: Users,
        hint: 'Compared with last month',
    },
    {
        label: 'Monthly revenue',
        value: '$8,142',
        change: '+9.4%',
        icon: CreditCard,
        hint: 'Net of refunds',
    },
    {
        label: 'Conversion',
        value: '4.8%',
        change: '+1.1%',
        icon: TrendingUp,
        hint: 'Visitor to signup',
    },
] as const;

function statusVariant(status: (typeof members)[number]['status']) {
    if (status === 'Active') return 'secondary' as const;
    if (status === 'Invited') return 'outline' as const;
    return 'ghost' as const;
}

export function DataDisplay() {
    return (
        <>
            <ComponentSection
                title="Table"
                description="A responsive data table with avatars, roles, and status badges. Horizontal overflow is handled for narrow screens."
            >
                <Example
                    bare
                    title="Team members"
                    description="4 people have access to this workspace."
                >
                    <Table>
                        <TableCaption>
                            A list of workspace members and their current
                            status.
                        </TableCaption>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Member</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">
                                    Access
                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {members.map((member) => (
                                <TableRow key={member.email}>
                                    <TableCell>
                                        <div className="flex items-center gap-2.5">
                                            <Avatar size="sm">
                                                <AvatarFallback>
                                                    {member.initials}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div className="min-w-0">
                                                <p className="truncate font-medium">
                                                    {member.name}
                                                </p>
                                                <p className="truncate text-xs text-muted-foreground">
                                                    {member.email}
                                                </p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">
                                        {member.role}
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant={statusVariant(
                                                member.status,
                                            )}
                                        >
                                            {member.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            variant="ghost"
                                            size="icon-sm"
                                            aria-label={`Actions for ${member.name}`}
                                        >
                                            <MoreHorizontal />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Example>
            </ComponentSection>

            <ComponentSection
                title="Stat cards"
                description="Cards turn a single metric into a scannable unit with context and a clear next action."
            >
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {stats.map((stat) => (
                        <Card key={stat.label}>
                            <CardHeader>
                                <CardTitle>{stat.label}</CardTitle>
                                <CardDescription>{stat.hint}</CardDescription>
                                <CardAction>
                                    <span className="flex size-8 items-center justify-center rounded-lg border bg-muted/50">
                                        <stat.icon className="size-4" />
                                    </span>
                                </CardAction>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-2xl font-semibold tracking-tight tabular-nums">
                                        {stat.value}
                                    </span>
                                    <Badge variant="secondary">
                                        {stat.change}
                                    </Badge>
                                </div>
                            </CardContent>
                            <CardFooter>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="w-full justify-between"
                                >
                                    View report
                                    <ArrowUpRight data-icon="inline-end" />
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            </ComponentSection>

            <ExampleGrid>
                <ComponentSection
                    title="Avatars"
                    description="Initials, images, groups, and presence indicators share one rounded silhouette."
                >
                    <div className="space-y-5">
                        <DemoRow>
                            <Avatar size="sm">
                                <AvatarFallback>AL</AvatarFallback>
                            </Avatar>
                            <Avatar>
                                <AvatarFallback>GH</AvatarFallback>
                            </Avatar>
                            <Avatar size="lg">
                                <AvatarFallback>AT</AvatarFallback>
                                <AvatarBadge />
                            </Avatar>
                        </DemoRow>

                        <Separator />

                        <div className="space-y-2">
                            <p className="text-xs font-medium text-muted-foreground">
                                Collaborators
                            </p>
                            <AvatarGroup>
                                <Avatar>
                                    <AvatarFallback>AL</AvatarFallback>
                                </Avatar>
                                <Avatar>
                                    <AvatarFallback>GH</AvatarFallback>
                                </Avatar>
                                <Avatar>
                                    <AvatarFallback>AT</AvatarFallback>
                                </Avatar>
                                <Avatar>
                                    <AvatarFallback>KJ</AvatarFallback>
                                </Avatar>
                                <AvatarGroupCount>+6</AvatarGroupCount>
                            </AvatarGroup>
                        </div>
                    </div>
                </ComponentSection>

                <ComponentSection
                    title="Chart"
                    description="Recharts inside a themed container. Colors resolve from chart tokens, including tooltips and axes."
                >
                    <div className="rounded-lg border bg-card p-4">
                        <div className="mb-4 flex items-start justify-between gap-4">
                            <div>
                                <p className="text-sm font-medium">
                                    Revenue vs expenses
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Last six months
                                </p>
                            </div>
                            <Badge variant="outline">USD</Badge>
                        </div>
                        <ChartContainer
                            config={chartConfig}
                            className="aspect-auto h-56 w-full"
                        >
                            <BarChart accessibilityLayer data={chartData}>
                                <CartesianGrid vertical={false} />
                                <XAxis
                                    dataKey="month"
                                    tickLine={false}
                                    axisLine={false}
                                    tickMargin={8}
                                />
                                <ChartTooltip
                                    content={<ChartTooltipContent />}
                                    cursor={false}
                                />
                                <Bar
                                    dataKey="revenue"
                                    fill="var(--color-revenue)"
                                    radius={[4, 4, 0, 0]}
                                />
                                <Bar
                                    dataKey="expenses"
                                    fill="var(--color-expenses)"
                                    radius={[4, 4, 0, 0]}
                                />
                            </BarChart>
                        </ChartContainer>
                        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1.5">
                                <span className="size-2 rounded-sm bg-chart-2" />
                                Revenue
                            </span>
                            <span className="flex items-center gap-1.5">
                                <span className="size-2 rounded-sm bg-chart-4" />
                                Expenses
                            </span>
                            <span className="ml-auto flex items-center gap-1.5">
                                <BarChart3 className="size-3.5" />
                                Updated today
                            </span>
                        </div>
                    </div>
                </ComponentSection>
            </ExampleGrid>
        </>
    );
}
