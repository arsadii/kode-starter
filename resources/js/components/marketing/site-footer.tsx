import { Link } from '@inertiajs/react';
import { siteConfig } from '@/lib/site';

export function SiteFooter() {
    return (
        <footer className="border-t">
            <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:px-6">
                <p>
                    © {new Date().getFullYear()} {siteConfig.name}. All rights
                    reserved.
                </p>
                <div className="flex items-center gap-6">
                    <Link
                        className="transition-colors hover:text-foreground"
                        href="/design-system"
                    >
                        Design system
                    </Link>
                </div>
            </div>
        </footer>
    );
}
