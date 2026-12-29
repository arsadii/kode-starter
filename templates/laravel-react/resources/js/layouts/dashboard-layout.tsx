import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { DashboardHeader } from '@/components/dashboard/dashboard-header';
import { DashboardSidebar } from '@/components/dashboard/dashboard-sidebar';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { ItemsProvider } from '@/providers/items-provider';

export default function DashboardLayout({ children }: { children: ReactNode }) {
    const sidebarOpen = usePage().props.sidebarOpen;

    return (
        <ItemsProvider>
            <SidebarProvider defaultOpen={sidebarOpen}>
                <DashboardSidebar />
                <SidebarInset>
                    <DashboardHeader />
                    <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                        {children}
                    </div>
                </SidebarInset>
            </SidebarProvider>
        </ItemsProvider>
    );
}
