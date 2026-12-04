import { AdminDashboard } from '@/components/admin/admin-dashboard';
import { getAdminDashboardData } from './queries';

export default async function AdminDashboardPage() {
  const data = await getAdminDashboardData();
  return <AdminDashboard data={data} />;
}
