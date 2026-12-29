import { usePage } from '@inertiajs/react';
import { ThemeSwitcher } from '@/components/marketing/theme-switcher';
import { DashboardBreadcrumbs } from '@/components/dashboard/dashboard-breadcrumbs';
import { UserInfo } from '@/components/user-info';
import { UserMenuContent } from '@/components/user-menu-content';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';

export function DashboardHeader() {
    const { props } = usePage();
    const user = props.auth?.user;

    return (
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
            <SidebarTrigger />
            <Separator orientation="vertical" className="mr-1 h-4" />
            <DashboardBreadcrumbs />
            <div className="ml-auto flex items-center gap-1.5">
                <ThemeSwitcher />
                {user ? (
                    <DropdownMenu>
                        <DropdownMenuTrigger
                            render={
                                <Button
                                    variant="ghost"
                                    className="size-10 rounded-full p-1"
                                >
                                    <UserInfo user={user} />
                                </Button>
                            }
                        />
                        <DropdownMenuContent align="end" className="w-56">
                            <UserMenuContent user={user} />
                        </DropdownMenuContent>
                    </DropdownMenu>
                ) : null}
            </div>
        </header>
    );
}
