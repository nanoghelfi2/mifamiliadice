import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { isCurrentUserAdmin } from '@/lib/admin';
import { AdminDashboard } from '@/modules/admin/components/admin-dashboard';
import { getAdminDashboardData } from '@/modules/admin/queries/admin.queries';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Administración',
    robots: {
        index: false,
        follow: false,
    },
};

export default async function AdminPage() {
    const isAdmin = await isCurrentUserAdmin();
    if (!isAdmin) {
        notFound();
    }

    const data = await getAdminDashboardData();

    return <AdminDashboard data={data} />;
}
