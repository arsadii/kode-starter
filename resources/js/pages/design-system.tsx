import { Head, Link } from '@inertiajs/react';
import { ArrowDown, Check, MoonStar, Palette, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Actions } from '@/components/design-system/actions';
import { DataDisplay } from '@/components/design-system/data-display';
import { Feedback } from '@/components/design-system/feedback';
import { Forms } from '@/components/design-system/forms';
import { Foundations } from '@/components/design-system/foundations';
import { LayoutSamples } from '@/components/design-system/layout';
import { Navigation } from '@/components/design-system/navigation';
import { Overlays } from '@/components/design-system/overlays';
import { Category } from '@/components/design-system/section';
import { SectionNav } from '@/components/design-system/section-nav';
import { catalogSections } from '@/components/design-system/sections';

const highlights = [
    { label: 'Semantic tokens', icon: Palette },
    { label: 'Light and dark', icon: MoonStar },
    { label: 'Base UI composition', icon: Sparkles },
] as const;

const categoryComponents = {
    foundations: Foundations,
    actions: Actions,
    forms: Forms,
    'data-display': DataDisplay,
    feedback: Feedback,
    layout: LayoutSamples,
    navigation: Navigation,
    overlays: Overlays,
} as const;

export default function DesignSystemPage() {
    return (
        <>
            <Head title="Design system" />
            <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
                <header className="flex flex-col gap-8 border-b pb-12">
                    <div className="max-w-3xl space-y-5">
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="outline" className="bg-background">
                                <Check data-icon="inline-start" />
                                Design system
                            </Badge>
                            <Badge variant="secondary">v1.0</Badge>
                        </div>
                        <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                            The whole surface, in one place.
                        </h1>
                        <p className="max-w-2xl text-base text-pretty text-muted-foreground sm:text-lg">
                            Every component in this starter, composed the way it
                            is meant to be used. Browse foundations, forms, data
                            display, navigation, and overlays, then copy the
                            patterns into your product.
                        </p>
                        <div className="flex flex-wrap items-center gap-3">
                            <Button render={<a href="#foundations" />}>
                                Start with foundations
                                <ArrowDown data-icon="inline-end" />
                            </Button>
                            <Button
                                variant="outline"
                                render={<Link href="/" />}
                            >
                                Back to home
                            </Button>
                        </div>
                    </div>

                    <dl className="grid gap-3 sm:grid-cols-3">
                        <div className="rounded-xl border bg-card p-4">
                            <dt className="text-xs text-muted-foreground">
                                Categories
                            </dt>
                            <dd className="mt-1 text-2xl font-semibold tabular-nums">
                                {catalogSections.length}
                            </dd>
                        </div>
                        <div className="rounded-xl border bg-card p-4">
                            <dt className="text-xs text-muted-foreground">
                                Primitives
                            </dt>
                            <dd className="mt-1 text-2xl font-semibold tabular-nums">
                                40+
                            </dd>
                        </div>
                        <div className="rounded-xl border bg-card p-4">
                            <dt className="text-xs text-muted-foreground">
                                Theme contract
                            </dt>
                            <dd className="mt-1 text-2xl font-semibold">
                                Tokens
                            </dd>
                        </div>
                    </dl>

                    <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
                        {highlights.map((item) => (
                            <li
                                key={item.label}
                                className="flex items-center gap-1.5"
                            >
                                <item.icon className="size-3.5" />
                                {item.label}
                            </li>
                        ))}
                    </ul>
                </header>

                <div className="mt-10 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12">
                    <div className="lg:sticky lg:top-20 lg:h-fit lg:self-start">
                        <SectionNav />
                    </div>

                    <div className="mt-8 space-y-16 lg:mt-0">
                        {catalogSections.map((section) => {
                            const Content = categoryComponents[section.id];
                            return (
                                <Category
                                    key={section.id}
                                    id={section.id}
                                    number={section.number}
                                    title={section.label}
                                    description={section.description}
                                >
                                    <Content />
                                </Category>
                            );
                        })}
                    </div>
                </div>

                <Separator className="my-16" />

                <footer className="flex flex-col items-start justify-between gap-6 rounded-2xl border bg-muted/30 p-6 sm:flex-row sm:items-center sm:p-8">
                    <div className="max-w-xl space-y-2">
                        <h2 className="text-xl font-semibold tracking-tight">
                            Use the catalog as a contract.
                        </h2>
                        <p className="text-sm text-pretty text-muted-foreground">
                            If an example here does not match what you are
                            building, fix the component first. The catalog
                            should stay true to the product, not the other way
                            around.
                        </p>
                    </div>
                    <Button
                        variant="outline"
                        render={<Link href="/dashboard" />}
                    >
                        See it in the dashboard
                    </Button>
                </footer>
            </div>
        </>
    );
}
