import * as React from 'react';

import { cn } from '@/lib/utils';

import { catalogSections } from './sections';

export function SectionNav() {
    const [active, setActive] = React.useState<string>(catalogSections[0].id);

    React.useEffect(() => {
        const elements = catalogSections
            .map((section) => document.getElementById(section.id))
            .filter((element): element is HTMLElement => element !== null);

        if (!elements.length) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort(
                        (a, b) =>
                            a.boundingClientRect.top - b.boundingClientRect.top,
                    );

                if (visible[0]) {
                    setActive(visible[0].target.id);
                }
            },
            { rootMargin: '-15% 0px -65% 0px', threshold: 0 },
        );

        for (const element of elements) observer.observe(element);
        return () => observer.disconnect();
    }, []);

    return (
        <nav
            aria-label="Design system sections"
            className="sticky top-16 z-30 -mx-4 self-start border-b bg-background/90 px-4 py-2 backdrop-blur lg:top-20 lg:-mx-0 lg:border-0 lg:bg-transparent lg:px-0 lg:py-0 lg:backdrop-blur-none"
        >
            <p className="mb-3 hidden text-xs font-medium tracking-wide text-muted-foreground uppercase lg:block">
                On this page
            </p>
            <ul className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:pb-0">
                {catalogSections.map((section) => {
                    const isActive = active === section.id;

                    return (
                        <li key={section.id} className="shrink-0">
                            <a
                                href={`#${section.id}`}
                                aria-current={isActive ? 'location' : undefined}
                                className={cn(
                                    'flex items-center gap-2 rounded-full px-2.5 py-1.5 text-sm whitespace-nowrap transition-colors lg:rounded-md lg:px-2',
                                    isActive
                                        ? 'bg-muted font-medium text-foreground'
                                        : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                                )}
                            >
                                <span className="font-mono text-[10px] tabular-nums opacity-60">
                                    {section.number}
                                </span>
                                {section.label}
                            </a>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
