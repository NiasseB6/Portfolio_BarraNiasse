import { Button } from '@/components/ui/button';
import { logoutAction } from '@/app/admin/actions';

export default function AdminDashboardPage() {
  return (
    <main id="contenu" tabIndex={-1} className="container-x min-h-screen py-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-heading text-3xl font-semibold text-foreground">
          Tableau de bord
        </h1>
        <form action={logoutAction}>
          <Button type="submit" variant="outline">
            Se déconnecter
          </Button>
        </form>
      </div>
    </main>
  );
}
