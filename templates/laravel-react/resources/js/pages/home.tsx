import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowRight,
    BarChart3,
    Boxes,
    CheckCircle2,
    LockKeyhole,
    Palette,
    Sparkles,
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
import { Separator } from '@/components/ui/separator';

const features = [
    {
        title: 'Authentication built in',
        description:
            'Laravel Fortify handles sign-up, sign-in, sessions, two-factor auth, passkeys, and account management.',
        icon: LockKeyhole,
    },
    {
        title: 'A dashboard you can keep',
        description:
            'A responsive app shell with sidebar navigation, KPI cards, charts, tables, and settings — all wired to mock data.',
        icon: BarChart3,
    },
    {
        title: 'Design system included',
        description:
            'Every component is built on shadcn/ui with Base UI primitives, neutral tokens, and light and dark themes.',
        icon: Palette,
    },
    {
        title: 'Server-side foundation',
        description:
            'Laravel with Inertia keeps routing, sessions, and validation on the server without giving up React.',
        icon: Boxes,
    },
    {
        title: 'Type-safe end to end',
        description:
            'React, Inertia, TypeScript, React Hook Form, and Zod give you guardrails from page to form.',
        icon: CheckCircle2,
    },
    {
        title: 'Made for real teams',
        description:
            'Mocked Items, profiles, and settings show the patterns. Swap in your API when you are ready.',
        icon: Users,
    },
];

export default function HomePage() {
    const { props } = usePage();
    const isSignedIn = Boolean(props.auth?.user);
    const primaryHref = isSignedIn ? '/dashboard' : '/register';
    const primaryLabel = isSignedIn ? 'Open dashboard' : 'Get started';

    return (
        <>
            <Head title="Home" />
            <section className="relative overflow-hidden border-b">
                <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--color-muted),transparent_65%)]"
                />
                <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center gap-8 px-4 py-24 text-center sm:px-6 sm:py-32">
                    <Badge variant="outline" className="gap-1.5 bg-background">
                        <Sparkles className="size-3" />
                        Laravel + Inertia + React + shadcn/ui
                    </Badge>
                    <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
                        Launch your next SaaS on a foundation that already
                        works.
                    </h1>
                    <p className="max-w-2xl text-lg text-pretty text-muted-foreground sm:text-xl">
                        Authentication, a polished dashboard, and a complete
                        design system — so you can spend your time on the
                        product instead of the plumbing.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                        <Button size="lg" render={<Link href={primaryHref} />}>
                            {primaryLabel}
                            <ArrowRight data-icon="inline-end" />
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            render={<Link href="/pricing" />}
                        >
                            View pricing
                        </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        No credit card required · Mock data included
                    </p>
                </div>
            </section>

            <section className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
                <div className="mx-auto mb-12 max-w-2xl text-center">
                    <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                        Everything you need to ship the first version
                    </h2>
                    <p className="mt-3 text-pretty text-muted-foreground">
                        Opinionated where it saves time, unopinionated where
                        your product needs to differ.
                    </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {features.map((feature) => (
                        <Card key={feature.title} className="bg-background">
                            <CardHeader>
                                <div className="mb-2 flex size-10 items-center justify-center rounded-lg border bg-muted/50">
                                    <feature.icon className="size-5" />
                                </div>
                                <CardTitle>{feature.title}</CardTitle>
                                <CardDescription>
                                    {feature.description}
                                </CardDescription>
                            </CardHeader>
                            <CardContent />
                        </Card>
                    ))}
                </div>
            </section>

            <Separator />

            <section className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
                <div className="flex flex-col items-center gap-6 rounded-2xl border bg-muted/30 px-6 py-16 text-center">
                    <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                        Start with the boring parts already done.
                    </h2>
                    <p className="max-w-xl text-pretty text-muted-foreground">
                        Clone the starter, connect your database, and make it
                        yours. The dashboard is mocked on purpose — replacing it
                        is a feature, not a migration.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                        <Button size="lg" render={<Link href={primaryHref} />}>
                            {primaryLabel}
                            <ArrowRight data-icon="inline-end" />
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            render={<Link href="/design-system" />}
                        >
                            Browse components
                        </Button>
                    </div>
                </div>
            </section>
        </>
    );
}
