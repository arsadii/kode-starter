import { Link, usePage } from '@inertiajs/react';
import { Boxes, LayoutDashboard, Settings } from 'lucide-react';
import { Logo } from '@/components/marketing/logo';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
    useSidebar,
} from '@/components/ui/sidebar';

const navItems = [
    {
        href: '/dashboard',
        label: 'Overview',
        icon: LayoutDashboard,
        exact: true,
    },
    { href: '/dashboard/items', label: 'Items', icon: Boxes, exact: false },
    {
        href: '/settings/profile',
        label: 'Settings',
        icon: Settings,
        exact: false,
    },
];

function useIsActive(href: string, exact: boolean) {
    const { url } = usePage();
    const pathname = url.split('?')[0];
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
}

function DashboardNavItem({
    href,
    label,
    icon: Icon,
    exact,
}: (typeof navItems)[number]) {
    const isActive = useIsActive(href, exact);
    const { setOpenMobile, isMobile } = useSidebar();

    return (
        <SidebarMenuItem>
            <SidebarMenuButton
                isActive={isActive}
                tooltip={label}
                render={<Link href={href} />}
                onClick={() => {
                    if (isMobile) setOpenMobile(false);
                }}
            >
                <Icon />
                <span>{label}</span>
            </SidebarMenuButton>
        </SidebarMenuItem>
    );
}

export function DashboardSidebar() {
    const { setOpenMobile, isMobile } = useSidebar();

    return (
        <Sidebar collapsible="icon">
            <SidebarHeader className="border-b border-sidebar-border/60">
                <div className="flex h-8 items-center px-1 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
                    <Logo className="group-data-[collapsible=icon]:[&>span:last-child]:hidden" />
                </div>
            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Workspace</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {navItems.map((item) => (
                                <DashboardNavItem key={item.href} {...item} />
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter className="border-t border-sidebar-border/60">
                <p className="px-2 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
                    Mock data — resets on reload.
                </p>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            tooltip="Back to site"
                            render={<Link href="/" />}
                            onClick={() => {
                                if (isMobile) setOpenMobile(false);
                            }}
                        >
                            <span aria-hidden="true">←</span>
                            <span>Back to site</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    );
}
