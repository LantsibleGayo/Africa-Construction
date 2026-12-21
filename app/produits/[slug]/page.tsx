import { notFound } from "next/navigation";
import Link from "next/link";
import SiteHeader from "../../../components/SiteHeader";
import SiteFooter from "../../../components/SiteFooter";
import ProjectGallery from "../../../components/ProjectGallery";
import BackLink from "../../../components/BackLink";
import { getMaisonBySlug, getMaisonSlugs } from "../../../lib/data";

export const dynamicParams = true;
export const revalidate = 60;

export async function generateStaticParams() {
  const slugs = await getMaisonSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const m = await getMaisonBySlug(slug);
  if (!m) return {};
  return {
    title: `${m.name} - Africa Construction`,
    description: m.description || `${m.name} à vendre à Lomé.`,
    openGraph: {
      title: `${m.name} - Africa Construction`,
      description: m.description || undefined,
      images: m.images[0] ? [m.images[0]] : undefined,
    },
  };
}

export default async function ProduitPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const m = await getMaisonBySlug(slug);
  if (!m) notFound();

  const sold = m.statut === "vendue";
  const waText = encodeURIComponent(
    `Bonjour, je souhaite obtenir des informations complémentaires sur la maison « ${m.name} » (${m.city}, ${m.price}). Merci de bien vouloir me recontacter.`
  );

  const specs: [string, string][] = [
    ["Prix", m.price],
    ["Surface habitable", m.surface],
    m.terrain ? ["Terrain", m.terrain] : null,
    m.chambres ? ["Chambres", m.chambres] : null,
    m.sallesDeBain ? ["Salles de bain", m.sallesDeBain] : null,
    m.etages ? ["Étages", m.etages] : null,
    m.delai ? ["Délai", m.delai] : null,
    m.materiaux ? ["Matériaux", m.materiaux] : null,
    ["Localisation", m.city],
  ].filter(Boolean) as [string, string][];

  return (
    <>
      <SiteHeader />
      <main className="proj">
        <BackLink className="proj-back" href="/#catalogue">
          Retour au catalogue
        </BackLink>

        {sold && (
          <div className="sold-banner" role="status">
            <strong>Cette maison a été vendue.</strong>
            <span>Découvrez nos maisons encore disponibles.</span>
            <Link className="a-btn primary" href="/#catalogue">
              Voir nos maisons disponibles
            </Link>
          </div>
        )}

        <div className="proj-grid">
          <ProjectGallery
            images={m.images.length ? m.images : ["/images/placeholder.jpg"]}
            gradient={m.gradient}
            name={m.name}
          />
          <div className="proj-info">
            <span className="cf-badge">{m.type}</span>
            <h1>{m.name}</h1>
            <p className="cf-city">{m.city}</p>
            <span className={`cf-status proj-status ${sold ? "sold" : ""}`}>
              {m.statutLabel}
            </span>
            <ul className="cf-specs">
              {specs.map(([k, v]) => (
                <li key={k}><strong>{k}</strong>{v}</li>
              ))}
            </ul>
            {m.equipements.length > 0 && (
              <div className="eq-chips">
                {m.equipements.map((e) => (
                  <span key={e} className="eq-chip">{e}</span>
                ))}
              </div>
            )}
            <p className="cf-desc">{m.description}</p>
            {!sold && (
              <div className="proj-actions">
                <Link
                  className="btn primary"
                  href={`/?projet=${encodeURIComponent(m.name)}#contact`}
                >
                  Nous contacter pour cette maison
                </Link>
                <a
                  className="btn ghost"
                  href={`https://wa.me/22892664216?text=${waText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp
                </a>
              </div>
            )}
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
