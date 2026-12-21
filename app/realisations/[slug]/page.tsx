import { notFound } from "next/navigation";
import Link from "next/link";
import SiteHeader from "../../../components/SiteHeader";
import SiteFooter from "../../../components/SiteFooter";
import ProductCarousel from "../../../components/ProductCarousel";
import ProjectGallery from "../../../components/ProjectGallery";
import BackLink from "../../../components/BackLink";
import {
  getRealisationBySlug,
  getRealisationCarouselItems,
  getRealisationSlugs,
} from "../../../lib/data";

export const dynamicParams = true;
export const revalidate = 60;

export async function generateStaticParams() {
  const slugs = await getRealisationSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const r = await getRealisationBySlug(slug);
  if (!r) return {};
  return {
    title: `${r.name} - Africa Construction`,
    description: r.description,
    openGraph: {
      title: `${r.name} - Africa Construction`,
      description: r.description,
      images: [r.images[0]],
    },
  };
}

export default async function RealisationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const r = await getRealisationBySlug(slug);
  if (!r) notFound();

  const items = await getRealisationCarouselItems();
  const others = items.filter((i) => i.slug !== r.slug);
  const waText = encodeURIComponent(
    `Bonjour, je souhaite en savoir plus sur le projet « ${r.name} » (${r.lieu}${r.annee ? `, ${r.annee}` : ""}). Merci de bien vouloir me recontacter.`
  );

  return (
    <>
      <SiteHeader />
      <main className="proj">
        <BackLink className="proj-back" href={`/?focus=${r.slug}#realisations`}>
          Retour au carrousel
        </BackLink>

        <div className="proj-grid">
          <ProjectGallery
            images={r.images}
            gradient={r.gradient}
            name={r.name}
          />
          <div className="proj-info">
            <span className="cf-badge">{r.categorie}</span>
            <h1>{r.name}</h1>
            <p className="cf-city">
              {r.lieu} - {r.annee}
            </p>
            <span className="cf-status proj-status">{r.statut}</span>
            <ul className="cf-specs">
              {r.client ? <li><strong>Client</strong>{r.client}</li> : null}
              {r.duree ? <li><strong>Durée des travaux</strong>{r.duree}</li> : null}
              {r.etendue ? <li><strong>Étendue</strong>{r.etendue}</li> : null}
            </ul>
            <p className="cf-desc">{r.description}</p>
            <div className="proj-result">
              <strong>Résultats</strong>
              <p>{r.resultats}</p>
            </div>
            <div className="proj-actions">
              <Link
                className="btn primary"
                href={`/?projet=${encodeURIComponent(r.name)}#contact`}
              >
                Demander un devis pour un projet similaire
              </Link>
              <a
                className="btn ghost"
                href={`https://wa.me/22892664216?text=${waText}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Nous contacter sur WhatsApp
              </a>
            </div>
          </div>
        </div>
      </main>

      <section className="proj-others">
        <ProductCarousel
          items={others}
          variant="project"
          kicker="Portfolio"
          title="Autres réalisations"
          lead="Découvrez d'autres projets livrés avec succès."
        />
      </section>

      <SiteFooter />
    </>
  );
}
