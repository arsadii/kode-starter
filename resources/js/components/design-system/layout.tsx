import * as React from 'react';
import {
    BarChart3,
    Bell,
    ChevronRight,
    House,
    Inbox,
    Search,
    Settings,
    Users,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarRail,
    SidebarTrigger,
} from '@/components/ui/sidebar';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

import { ComponentSection, DemoRow, Example } from './section';

const sidebarNav: Array<{
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
}> = [
    { label: 'Overview', icon: House },
    { label: 'Inbox', icon: Inbox, badge: '4' },
    { label: 'Analytics', icon: BarChart3 },
    { label: 'Team', icon: Users },
    { label: 'Settings', icon: Settings },
];

function ShellPreview() {
    return (
        <Example
            title="Preview"
            description="A composed shell, isolated in its own frame so it cannot be mistaken for app chrome."
            bare
            contentClassName="bg-muted/40 p-3 sm:p-4"
        >
            <div className="relative isolate mx-auto h-[26rem] w-full max-w-3xl overflow-hidden rounded-lg border bg-background shadow-sm">
                <SidebarProvider defaultOpen className="h-full min-h-0">
                    <Sidebar className="relative h-full border-r">
                        <SidebarHeader>
                            <div className="flex items-center gap-2 px-2 py-1.5">
                                <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
                                    <BarChart3 className="size-4" />
                                </span>
                                <span className="text-sm font-semibold tracking-tight">
                                    Acme
                                </span>
                            </div>
                        </SidebarHeader>
                        <SidebarContent>
                            <SidebarGroup>
                                <SidebarGroupLabel>Workspace</SidebarGroupLabel>
                                <SidebarGroupContent>
                                    <SidebarMenu>
                                        {sidebarNav.map((item, index) => (
                                            <SidebarMenuItem key={item.label}>
                                                <SidebarMenuButton
                                                    isActive={index === 0}
                                                    tooltip={item.label}
                                                >
                                                    <item.icon />
                                                    <span>{item.label}</span>
                                                    {item.badge ? (
                                                        <Badge
                                                            variant="secondary"
                                                            className="ml-auto"
                                                        >
                                                            {item.badge}
                                                        </Badge>
                                                    ) : null}
                                                </SidebarMenuButton>
                                            </SidebarMenuItem>
                                        ))}
                                    </SidebarMenu>
                                </SidebarGroupContent>
                            </SidebarGroup>
                        </SidebarContent>
                        <SidebarFooter>
                            <div className="rounded-md border bg-card p-2.5 text-xs">
                                <p className="font-medium">Storage</p>
                                <p className="mt-0.5 text-muted-foreground">
                                    64 GB of 100 GB used
                                </p>
                            </div>
                        </SidebarFooter>
                        <SidebarRail />
                    </Sidebar>
                    <SidebarInset>
                        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
                            <SidebarTrigger className="-ml-1" />
                            <Separator
                                orientation="vertical"
                                className="mr-1 h-4"
                            />
                            <div className="flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
                                <span className="truncate">Workspace</span>
                                <ChevronRight className="size-3" />
                                <span className="truncate font-medium text-foreground">
                                    Overview
                                </span>
                            </div>
                            <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label="Notifications"
                                className="ml-auto"
                            >
                                <Bell />
                            </Button>
                        </header>
                        <div className="flex-1 space-y-4 p-4">
                            <div>
                                <h4 className="text-base font-semibold">
                                    Overview
                                </h4>
                                <p className="text-xs text-muted-foreground">
                                    The shell collapses on desktop and becomes a
                                    sheet on mobile.
                                </p>
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Visitors</CardTitle>
                                        <CardDescription>
                                            Last 7 days
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-xl font-semibold tabular-nums">
                                            8,204
                                        </p>
                                    </CardContent>
                                </Card>
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Conversion</CardTitle>
                                        <CardDescription>
                                            Last 7 days
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-xl font-semibold tabular-nums">
                                            4.8%
                                        </p>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </SidebarInset>
                </SidebarProvider>
            </div>
        </Example>
    );
}

export function LayoutSamples() {
    const [tab, setTab] = React.useState('overview');

    return (
        <>
            <ComponentSection
                title="Responsive grid"
                description="A card grid that moves from one column on phones to two on tablets and three on desktop."
            >
                <Example>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {[
                            'Alpha',
                            'Bravo',
                            'Charlie',
                            'Delta',
                            'Echo',
                            'Foxtrot',
                        ].map((label) => (
                            <div
                                key={label}
                                className="flex min-h-20 items-center justify-between rounded-lg border bg-card p-3"
                            >
                                <div>
                                    <p className="text-sm font-medium">
                                        {label}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Grid item
                                    </p>
                                </div>
                                <Badge variant="outline">01</Badge>
                            </div>
                        ))}
                    </div>
                </Example>
            </ComponentSection>

            <ComponentSection
                title="Scroll area"
                description="Long content stays in its own scroll container with a visible, token-styled scrollbar."
            >
                <Example>
                    <div className="h-40 overflow-y-auto rounded-lg border bg-card p-4">
                        <p className="mb-3 text-sm font-medium">
                            Release notes
                        </p>
                        <div className="space-y-3 pr-2 text-sm text-muted-foreground">
                            {Array.from({ length: 8 }, (_, index) => (
                                <p key={index}>
                                    <span className="font-mono text-xs text-foreground">
                                        0.{index + 1}
                                    </span>{' '}
                                    — Improved keyboard navigation across
                                    overlays and form controls.
                                </p>
                            ))}
                        </div>
                    </div>
                </Example>
            </ComponentSection>

            <ComponentSection
                title="Tabs as layout"
                description="Tabs divide a dense settings surface without adding another page load."
            >
                <Tabs value={tab} onValueChange={setTab}>
                    <DemoRow className="justify-between border-b pb-3">
                        <TabsList>
                            <TabsTrigger value="overview">Overview</TabsTrigger>
                            <TabsTrigger value="activity">Activity</TabsTrigger>
                            <TabsTrigger value="settings">Settings</TabsTrigger>
                        </TabsList>
                        <Button variant="outline" size="sm">
                            <Search data-icon="inline-start" />
                            Find
                        </Button>
                    </DemoRow>
                    <div className="pt-4">
                        {tab === 'overview' ? (
                            <div className="grid gap-3 sm:grid-cols-3">
                                {['Members', 'Projects', 'Drafts'].map(
                                    (label) => (
                                        <div
                                            key={label}
                                            className="rounded-lg border bg-card p-4"
                                        >
                                            <p className="text-xs text-muted-foreground">
                                                {label}
                                            </p>
                                            <p className="mt-1 text-xl font-semibold tabular-nums">
                                                24
                                            </p>
                                        </div>
                                    ),
                                )}
                            </div>
                        ) : null}
                        {tab === 'activity' ? (
                            <div className="space-y-2">
                                {[
                                    'Published the pricing page',
                                    'Invited two teammates',
                                    'Updated the brand tokens',
                                ].map((item) => (
                                    <div
                                        key={item}
                                        className="rounded-md border px-3 py-2 text-sm"
                                    >
                                        {item}
                                    </div>
                                ))}
                            </div>
                        ) : null}
                        {tab === 'settings' ? (
                            <div className="max-w-md space-y-3">
                                <label
                                    className="block text-sm font-medium"
                                    htmlFor="ds-layout-name"
                                >
                                    Workspace name
                                </label>
                                <Input
                                    id="ds-layout-name"
                                    defaultValue="Acme"
                                />
                            </div>
                        ) : null}
                    </div>
                </Tabs>
            </ComponentSection>

            <ComponentSection
                title="Application shell"
                description="SidebarProvider coordinates the desktop rail and the mobile sheet. The preview is intentionally compact; on phones the sidebar opens as a sheet."
            >
                <ShellPreview />
            </ComponentSection>
        </>
    );
}
