import {
    ArrowRight,
    BarChart3,
    Bell,
    Check,
    ChevronRight,
    Command,
    Search,
    Settings,
    Sparkles,
    Users,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

import { ComponentSection, DemoRow, Example, ExampleGrid } from './section';

const colorTokens = [
    { name: 'background', swatch: 'bg-background', text: 'text-foreground' },
    { name: 'foreground', swatch: 'bg-foreground', text: 'text-background' },
    { name: 'card', swatch: 'bg-card', text: 'text-card-foreground' },
    { name: 'primary', swatch: 'bg-primary', text: 'text-primary-foreground' },
    {
        name: 'secondary',
        swatch: 'bg-secondary',
        text: 'text-secondary-foreground',
    },
    { name: 'muted', swatch: 'bg-muted', text: 'text-muted-foreground' },
    { name: 'accent', swatch: 'bg-accent', text: 'text-accent-foreground' },
    { name: 'destructive', swatch: 'bg-destructive', text: 'text-background' },
    { name: 'border', swatch: 'bg-border', text: 'text-foreground' },
    { name: 'ring', swatch: 'bg-ring', text: 'text-background' },
    { name: 'chart-1', swatch: 'bg-chart-1', text: 'text-background' },
    { name: 'chart-2', swatch: 'bg-chart-2', text: 'text-background' },
    { name: 'chart-3', swatch: 'bg-chart-3', text: 'text-background' },
    { name: 'chart-4', swatch: 'bg-chart-4', text: 'text-background' },
    { name: 'chart-5', swatch: 'bg-chart-5', text: 'text-background' },
    { name: 'sidebar', swatch: 'bg-sidebar', text: 'text-sidebar-foreground' },
    {
        name: 'sidebar-accent',
        swatch: 'bg-sidebar-accent',
        text: 'text-sidebar-accent-foreground',
    },
    {
        name: 'sidebar-border',
        swatch: 'bg-sidebar-border',
        text: 'text-foreground',
    },
] as const;

const typography = [
    {
        label: 'Display',
        className: 'text-4xl font-semibold tracking-tight sm:text-5xl',
        sample: 'Build with confidence',
    },
    {
        label: 'Heading 1',
        className: 'text-3xl font-semibold tracking-tight',
        sample: 'A foundation that works',
    },
    {
        label: 'Heading 2',
        className: 'text-2xl font-semibold tracking-tight',
        sample: 'Everything you need',
    },
    {
        label: 'Heading 3',
        className: 'text-lg font-medium',
        sample: 'Project settings',
    },
    {
        label: 'Body',
        className: 'text-base leading-7',
        sample: 'Opinionated where it saves time, unopinionated where your product needs to differ.',
    },
    {
        label: 'Small',
        className: 'text-sm text-muted-foreground',
        sample: 'Supporting copy for labels, descriptions, and metadata.',
    },
    {
        label: 'Label',
        className: 'text-sm font-medium',
        sample: 'Email address',
    },
] as const;

const radius = [
    { label: 'sm', className: 'rounded-sm' },
    { label: 'md', className: 'rounded-md' },
    { label: 'lg', className: 'rounded-lg' },
    { label: 'xl', className: 'rounded-xl' },
    { label: '2xl', className: 'rounded-2xl' },
    { label: '3xl', className: 'rounded-3xl' },
    { label: '4xl', className: 'rounded-4xl' },
] as const;

const elevation = [
    { label: 'xs', className: 'shadow-xs' },
    { label: 'sm', className: 'shadow-sm' },
    { label: 'md', className: 'shadow-md' },
    { label: 'lg', className: 'shadow-lg' },
] as const;

const spacing = [
    { label: '0.5', className: 'w-0.5' },
    { label: '1', className: 'w-1' },
    { label: '2', className: 'w-2' },
    { label: '3', className: 'w-3' },
    { label: '4', className: 'w-4' },
    { label: '6', className: 'w-6' },
    { label: '8', className: 'w-8' },
    { label: '12', className: 'w-12' },
    { label: '16', className: 'w-16' },
] as const;

const icons = [
    { icon: Search, label: 'Search' },
    { icon: Bell, label: 'Bell' },
    { icon: Command, label: 'Command' },
    { icon: Settings, label: 'Settings' },
    { icon: Users, label: 'Users' },
    { icon: BarChart3, label: 'Chart' },
    { icon: Check, label: 'Check' },
    { icon: ChevronRight, label: 'Chevron' },
    { icon: Sparkles, label: 'Sparkles' },
    { icon: ArrowRight, label: 'Arrow' },
] as const;

export function Foundations() {
    return (
        <>
            <ComponentSection
                title="Color tokens"
                description="Every surface, border, and status color resolves through a semantic token. Components never hardcode a palette value."
            >
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                    {colorTokens.map((token) => (
                        <div
                            key={token.name}
                            className="overflow-hidden rounded-lg border bg-card"
                        >
                            <div
                                className={cn(
                                    'flex h-14 items-end justify-end border-b p-2',
                                    token.swatch,
                                    token.text,
                                )}
                            >
                                <span className="font-mono text-[10px] opacity-70">
                                    Aa
                                </span>
                            </div>
                            <div className="flex items-center justify-between gap-2 px-2.5 py-2">
                                <span className="truncate font-mono text-[11px]">
                                    {token.name}
                                </span>
                                <span className="size-1.5 shrink-0 rounded-full bg-border" />
                            </div>
                        </div>
                    ))}
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                    Preview values follow light and dark themes automatically.
                    Chart tokens are intentionally monochrome in this starter.
                </p>
            </ComponentSection>

            <ComponentSection
                title="Typography"
                description="A compact type scale built on the Geist sans stack with a matching mono face for code and data."
            >
                <div className="divide-y overflow-hidden rounded-xl border bg-card">
                    {typography.map((row) => (
                        <div
                            key={row.label}
                            className="grid gap-2 px-4 py-4 sm:grid-cols-[7rem_minmax(0,1fr)] sm:items-baseline"
                        >
                            <span className="font-mono text-[11px] tracking-wide text-muted-foreground">
                                {row.label}
                            </span>
                            <p className={cn('text-pretty', row.className)}>
                                {row.sample}
                            </p>
                        </div>
                    ))}
                    <div className="grid gap-2 px-4 py-4 sm:grid-cols-[7rem_minmax(0,1fr)] sm:items-baseline">
                        <span className="font-mono text-[11px] tracking-wide text-muted-foreground">
                            Code
                        </span>
                        <code className="w-fit rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs">
                            pnpm exec tsc --noEmit
                        </code>
                    </div>
                </div>
            </ComponentSection>

            <ExampleGrid>
                <ComponentSection
                    title="Radius"
                    description="Radius scales from the shared --radius variable, so the entire product can round up or square off at once."
                >
                    <div className="flex flex-wrap gap-3">
                        {radius.map((item) => (
                            <div
                                key={item.label}
                                className="flex flex-col items-center gap-1.5"
                            >
                                <div
                                    className={cn(
                                        'size-14 border bg-muted/60',
                                        item.className,
                                    )}
                                />
                                <span className="font-mono text-[11px] text-muted-foreground">
                                    {item.label}
                                </span>
                            </div>
                        ))}
                    </div>
                </ComponentSection>

                <ComponentSection
                    title="Elevation"
                    description="Shadows remain subtle and rely on rings for definition, keeping hierarchy legible in both themes."
                >
                    <div className="grid grid-cols-2 gap-3">
                        {elevation.map((item) => (
                            <div
                                key={item.label}
                                className={cn(
                                    'flex h-16 items-end rounded-lg border bg-card p-2.5 ring-1 ring-border',
                                    item.className,
                                )}
                            >
                                <span className="font-mono text-[11px] text-muted-foreground">
                                    shadow-{item.label}
                                </span>
                            </div>
                        ))}
                    </div>
                </ComponentSection>
            </ExampleGrid>

            <ComponentSection
                title="Spacing"
                description="One 4px-based scale drives padding, gaps, and layout. Values map to Tailwind's spacing utilities, so rhythm stays consistent across every surface."
            >
                <div className="overflow-hidden rounded-xl border bg-card">
                    {spacing.map((step) => (
                        <div
                            key={step.label}
                            className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-4 border-b px-4 py-2.5 last:border-b-0"
                        >
                            <span className="font-mono text-[11px] text-muted-foreground">
                                gap-{step.label}
                            </span>
                            <div className="flex items-center gap-3">
                                <span
                                    className={cn(
                                        'h-4 rounded-sm bg-primary',
                                        step.className,
                                    )}
                                />
                                <span className="font-mono text-[11px] text-muted-foreground">
                                    {Number(step.label) * 4}px
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
                <p className="mt-3 text-xs text-muted-foreground">
                    Use the smallest step that keeps targets comfortable: 2 for
                    tight control groups, 3–4 within cards, and 6–8 between page
                    sections.
                </p>
            </ComponentSection>

            <ComponentSection
                title="Iconography"
                description="Lucide icons are sized by the component they sit in, with 16px as the default inline size."
            >
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                    {icons.map((item) => (
                        <div
                            key={item.label}
                            className="flex items-center gap-2.5 rounded-lg border bg-card px-3 py-2.5"
                        >
                            <span className="flex size-8 items-center justify-center rounded-md bg-muted text-foreground">
                                <item.icon className="size-4" />
                            </span>
                            <span className="text-xs text-muted-foreground">
                                {item.label}
                            </span>
                        </div>
                    ))}
                </div>
            </ComponentSection>

            <ComponentSection
                title="Composition in context"
                description="Tokens and type working together in a small summary card, with a badge, separator, and numeric display."
            >
                <Example>
                    <Card className="mx-auto max-w-md">
                        <CardHeader>
                            <div className="flex items-center justify-between gap-3">
                                <div className="flex size-9 items-center justify-center rounded-lg border bg-muted/50">
                                    <Sparkles className="size-4" />
                                </div>
                                <Badge variant="secondary">Live preview</Badge>
                            </div>
                            <CardTitle>Monthly active users</CardTitle>
                            <CardDescription>
                                Token-driven surfaces stay consistent across
                                marketing and product.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-baseline gap-3">
                                <span className="text-3xl font-semibold tracking-tight tabular-nums">
                                    12,480
                                </span>
                                <Badge variant="outline">+18.2%</Badge>
                            </div>
                            <Separator />
                            <DemoRow className="justify-between text-xs text-muted-foreground">
                                <span>Compared with last month</span>
                                <span className="font-mono">2026-12</span>
                            </DemoRow>
                        </CardContent>
                    </Card>
                </Example>
            </ComponentSection>
        </>
    );
}
