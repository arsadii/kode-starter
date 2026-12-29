import * as React from 'react';

import { cn } from '@/lib/utils';

type CategoryProps = {
    id: string;
    number: string;
    title: string;
    description: string;
    children: React.ReactNode;
};

export function Category({
    id,
    number,
    title,
    description,
    children,
}: CategoryProps) {
    return (
        <section
            id={id}
            data-ds-category={id}
            className="scroll-mt-32 border-t pt-12 first:border-t-0 first:pt-0"
        >
            <header className="mb-8 max-w-2xl">
                <p className="mb-2 font-mono text-xs tracking-widest text-muted-foreground">
                    {number}
                </p>
                <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                    {title}
                </h2>
                <p className="mt-2 text-sm text-pretty text-muted-foreground sm:text-base">
                    {description}
                </p>
            </header>
            <div className="space-y-8">{children}</div>
        </section>
    );
}

type ComponentSectionProps = {
    id?: string;
    title: string;
    description?: string;
    children: React.ReactNode;
    className?: string;
};

export function ComponentSection({
    id,
    title,
    description,
    children,
    className,
}: ComponentSectionProps) {
    return (
        <section
            id={id}
            data-ds-section
            className={cn('scroll-mt-32 space-y-3', className)}
        >
            <div>
                <h3 className="text-base font-medium tracking-tight">
                    {title}
                </h3>
                {description ? (
                    <p className="mt-1 max-w-2xl text-sm text-pretty text-muted-foreground">
                        {description}
                    </p>
                ) : null}
            </div>
            {children}
        </section>
    );
}

type ExampleProps = {
    title?: string;
    description?: string;
    children: React.ReactNode;
    bare?: boolean;
    className?: string;
    contentClassName?: string;
};

export function Example({
    title,
    description,
    children,
    bare = false,
    className,
    contentClassName,
}: ExampleProps) {
    return (
        <div
            className={cn(
                'overflow-hidden rounded-xl border bg-card',
                className,
            )}
        >
            {title || description ? (
                <div className="border-b bg-muted/40 px-4 py-3">
                    {title ? (
                        <p className="text-sm font-medium">{title}</p>
                    ) : null}
                    {description ? (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                            {description}
                        </p>
                    ) : null}
                </div>
            ) : null}
            <div
                className={cn(
                    'bg-background/60',
                    bare ? '' : 'p-4 sm:p-6',
                    contentClassName,
                )}
            >
                {children}
            </div>
        </div>
    );
}

export function ExampleGrid({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={cn('grid gap-4 md:grid-cols-2', className)}>
            {children}
        </div>
    );
}

export function DemoRow({
    children,
    className,
}: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={cn('flex flex-wrap items-center gap-2', className)}>
            {children}
        </div>
    );
}
