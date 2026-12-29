import { Link } from '@inertiajs/react';
import { Layers } from 'lucide-react';
import { siteConfig } from '@/lib/site';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
    return (
        <Link
            href="/"
            className={cn(
                'flex items-center gap-2 font-semibold tracking-tight',
                className,
            )}
        >
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Layers className="size-4" />
            </span>
            <span>{siteConfig.name}</span>
        </Link>
    );
}
