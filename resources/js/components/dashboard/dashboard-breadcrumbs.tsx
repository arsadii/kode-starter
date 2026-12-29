import { Link, usePage } from '@inertiajs/react';
import { Fragment } from 'react';
import { useItems } from '@/providers/items-provider';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

type Crumb = {
    label: string;
    href?: string;
};

function useDashboardCrumbs(): Crumb[] {
    const { url } = usePage();
    const pathname = url.split('?')[0];
    const { getItem } = useItems();
    const segments = pathname.split('/').filter(Boolean);

    if (segments[0] === 'settings') {
        return [{ label: 'Settings' }];
    }

    if (segments.length <= 1) {
        return [{ label: 'Overview' }];
    }

    if (segments[1] === 'items') {
        const itemId = segments[2];
        if (itemId) {
            const item = getItem(decodeURIComponent(itemId));
            return [
                { label: 'Items', href: '/dashboard/items' },
                { label: item?.name ?? decodeURIComponent(itemId) },
            ];
        }
        return [{ label: 'Items' }];
    }

    return [{ label: 'Overview', href: '/dashboard' }];
}

export function DashboardBreadcrumbs() {
    const crumbs = useDashboardCrumbs();

    return (
        <Breadcrumb className="min-w-0">
            <BreadcrumbList className="flex-nowrap">
                <BreadcrumbItem className="hidden shrink-0 sm:inline-flex">
                    <BreadcrumbLink render={<Link href="/dashboard" />}>
                        Dashboard
                    </BreadcrumbLink>
                </BreadcrumbItem>
                {crumbs.map((crumb, index) => {
                    const isLast = index === crumbs.length - 1;
                    return (
                        <Fragment key={`${crumb.label}-${index}`}>
                            <BreadcrumbSeparator className="hidden sm:block" />
                            <BreadcrumbItem className="min-w-0">
                                {crumb.href && !isLast ? (
                                    <BreadcrumbLink
                                        render={<Link href={crumb.href} />}
                                    >
                                        {crumb.label}
                                    </BreadcrumbLink>
                                ) : (
                                    <BreadcrumbPage className="max-w-[14rem] truncate sm:max-w-xs">
                                        {crumb.label}
                                    </BreadcrumbPage>
                                )}
                            </BreadcrumbItem>
                        </Fragment>
                    );
                })}
            </BreadcrumbList>
        </Breadcrumb>
    );
}
