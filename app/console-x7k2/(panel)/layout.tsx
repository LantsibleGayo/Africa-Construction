import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminUser } from "../../../lib/supabase/session";
import { isSupabaseConfigured } from "../../../lib/supabase/server";
import AdminNav from "../AdminNav";
import AdminTopLoader from "../AdminTopLoader";
import { adminLogout } from "../actions";

export const metadata: Metadata = {
  title: "Administration - Africa Construction",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) {
    return (
      <main style={{ padding: 40, color: "#fff", background: "#0a1a33", minHeight: "100vh" }}>
        <h1>Configuration requise</h1>
        <p>
          Ajoutez les variables Supabase dans <code>.env.local</code> (voir{" "}
          <code>.env.example</code>).
        </p>
      </main>
    );
  }
  const user = await getAdminUser();
  if (!user) redirect("/console-x7k2/login");

  return (
    <div className="admin-shell">
      <AdminTopLoader />
      <aside className="admin-side">
        <Link href="/console-x7k2" className="admin-brand" prefetch aria-label="Africa Construction - administration">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.svg" alt="Africa Construction" className="admin-logo" width={150} height={48} />
        </Link>
        <AdminNav />
        <form action={adminLogout} className="admin-logout">
          <button type="submit">Déconnexion</button>
        </form>
      </aside>
      <main className="admin-main">{children}</main>
      <nav className="admin-bottom" aria-label="Navigation admin mobile">
        <Link href="/console-x7k2" prefetch>Tableau</Link>
        <Link href="/console-x7k2/maisons" prefetch>Maisons</Link>
        <Link href="/console-x7k2/realisations" prefetch>Réalisations</Link>
        <form action={adminLogout}>
          <button type="submit">Quitter</button>
        </form>
      </nav>
    </div>
  );
}
