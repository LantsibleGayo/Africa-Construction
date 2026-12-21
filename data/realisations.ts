export interface Realisation {
  id: number;
  slug: string;
  name: string;
  categorie: string;
  lieu: string;
  annee: string;
  statut: string;
  duree: string;
  client?: string;
  etendue: string;
  description: string;
  resultats: string;
  gradient: string;
  images: string[];
}

const G = {
  a: "linear-gradient(160deg,#1d3a6e 0%,#0a1a33 60%,#f7801e 140%)",
  b: "linear-gradient(160deg,#8a5a2b 0%,#0a1a33 65%,#f7801e 150%)",
  c: "linear-gradient(160deg,#2e7d4f 0%,#0a1a33 65%,#f7801e 150%)",
  d: "linear-gradient(160deg,#6a3d9a 0%,#0a1a33 60%,#f7801e 140%)",
};

const imgs = (slug: string) => [1, 2, 3, 4].map((i) => `/realisations/${slug}/${i}.jpg`);

export const realisations: Realisation[] = [
  {
    id: 1,
    slug: "immeuble-residentiel",
    name: "Immeuble résidentiel",
    categorie: "Bâtiment",
    lieu: "Cotonou",
    annee: "2024",
    statut: "Livré",
    duree: "8 mois",
    client: "Promoteur immobilier",
    etendue: "1 200 m² de surface plancher - R+4",
    description:
      "Construction complète d'un immeuble résidentiel de 24 logements : gros œuvre, second œuvre, plomberie, électricité et finitions.",
    resultats:
      "Livraison conforme au planning, budget respecté, ouvrage livré sans réserve après réception provisoire.",
    gradient: G.a,
    images: imgs("immeuble-residentiel"),
  },
  {
    id: 2,
    slug: "route-rurale",
    name: "Route rurale",
    categorie: "Route",
    lieu: "Zone rurale",
    annee: "2023",
    statut: "Livré",
    duree: "6 mois",
    etendue: "12 km de chaussée",
    description:
      "Terrassement, construction de la plateforme, pose de la couche de base et revêtement en terre-ciment sur 12 km de route rurale.",
    resultats:
      "Chaussée carrossable toute l'année, désenclavement de 3 villages et de leurs exploitations agricoles.",
    gradient: G.b,
    images: imgs("route-rurale"),
  },
  {
    id: 3,
    slug: "ecole-primaire",
    name: "École primaire",
    categorie: "Éducation",
    lieu: "Porto-Novo",
    annee: "2024",
    statut: "Livré",
    duree: "5 mois",
    client: "Mairie de Porto-Novo",
    etendue: "850 m² - 8 salles de classe",
    description:
      "Construction d'une école primaire de 8 salles de classe, cour de récréation, bloc administratif et clôture périmétrique.",
    resultats:
      "École inaugurée et accueillant dès la rentrée scolaire, capacité pour 400 élèves.",
    gradient: G.c,
    images: imgs("ecole-primaire"),
  },
  {
    id: 4,
    slug: "pont-seeings",
    name: "Pont & Seeings",
    categorie: "Ouvrage d'art",
    lieu: "Abidjan",
    annee: "2025",
    statut: "Livré",
    duree: "14 mois",
    etendue: "Pont de 45 m - 2 travées",
    description:
      "Réalisation d'un pont en béton armé de 45 mètres avec ses voiries d'accès et ouvrages de seeings (passages inférieurs et dalots).",
    resultats:
      "Ouvrage réceptionné sans réserve, trafic routier rétabli, durabilité garantie 10 ans.",
    gradient: G.d,
    images: imgs("pont-seeings"),
  },
];

export interface CarouselItem {
  id: number | string;
  name: string;
  slug: string;
  gradient: string;
  image?: string;
  badge?: string;
  line2?: string;
  ctaLabel?: string;
  detailHref?: string;
  payload?: unknown;
}

export const realisationCarouselItems: CarouselItem[] = realisations.map((r) => ({
  id: r.id,
  name: r.name,
  slug: r.slug,
  gradient: r.gradient,
  image: r.images[0],
  badge: r.categorie,
  line2: `${r.lieu} - ${r.annee}`,
  detailHref: `/realisations/${r.slug}`,
}));
