import { Head } from '@inertiajs/react';
import { DashboardOverview } from '@/components/dashboard/dashboard-overview';

export default function Dashboard() {
    return (
        <>
            <Head title="Overview" />
            <DashboardOverview />
        </>
    );
}
