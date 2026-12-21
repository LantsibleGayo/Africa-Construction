import { createServiceClient } from "../../../../lib/supabase/server";
import ParametresForm from "./ParametresForm";

export const dynamic = "force-dynamic";

export default async function ParametresPage() {
  const sb = createServiceClient()!;
  const { data } = await sb.from("parametres").select("*");
  const params = Object.fromEntries((data ?? []).map((p: any) => [p.cle, p.valeur]));
  return (
    <div className="admin-page">
      <h1>Paramètres</h1>
      <ParametresForm initial={params} />
    </div>
  );
}
