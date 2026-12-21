export interface House {
  id: number;
  slug: string;
  name: string;
  city: string;
  price: string;
  surface: string;
  rooms: string;
  status: string;
  gradient: string;
  shots: string[];
  desc: string;
}

const G = {
  a: "linear-gradient(160deg,#f7801e 0%,#7a2d00 55%,#0a1a33 130%)",
  b: "linear-gradient(160deg,#1d3a6e 0%,#0a1a33 60%,#f7801e 140%)",
  c: "linear-gradient(160deg,#2e7d4f 0%,#0a1a33 65%,#f7801e 150%)",
  d: "linear-gradient(160deg,#6a3d9a 0%,#0a1a33 60%,#f7801e 140%)",
  e: "linear-gradient(160deg,#8a5a2b 0%,#0a1a33 65%,#f7801e 150%)",
  f: "linear-gradient(160deg,#b3372f 0%,#0a1a33 60%,#f7801e 140%)",
};

export const houses: House[] = [
  {
    id: 1,
    slug: "villa-les-cocotiers",
    name: "Villa Les Cocotiers",
    city: "Lomé - Bè-Kpota",
    price: "85 000 000 FCFA",
    surface: "220 m²",
    rooms: "5 pièces",
    status: "À vendre",
    gradient: G.a,
    shots: [G.a, G.b, G.c],
    desc: "Magnifique villa contemporary avec jardin paysager, piscine et garage double. Quartier résidentiel calme et sécurisé.",
  },
  {
    id: 2,
    slug: "maison-akodessawa",
    name: "Maison Akodessawa",
    city: "Lomé - Akodessawa",
    price: "45 000 000 FCFA",
    surface: "140 m²",
    rooms: "4 pièces",
    status: "À vendre",
    gradient: G.b,
    shots: [G.b, G.d, G.a],
    desc: "Belle maison familiale à proximité des écoles et du marché. Construction récente, finitions soignées.",
  },
  {
    id: 3,
    slug: "bungalow-agoe",
    name: "Bungalow Agoè",
    city: "Lomé - Agoè",
    price: "28 000 000 FCFA",
    surface: "95 m²",
    rooms: "3 pièces",
    status: "À vendre",
    gradient: G.c,
    shots: [G.c, G.e, G.b],
    desc: "Bungalow cosy idéal pour un premier achat ou une résidence secondaire. Terrain cloturé, forage et électricité.",
  },
  {
    id: 4,
    slug: "villa-be-kpota",
    name: "Villa BE-Kpota",
    city: "Lomé - Bè-Kpota",
    price: "120 000 000 FCFA",
    surface: "350 m²",
    rooms: "7 pièces",
    status: "À vendre",
    gradient: G.d,
    shots: [G.d, G.a, G.f],
    desc: "Villa de prestige avec rooftop, salle de réception et dépendance. Vue dégagée, quartier haut standing.",
  },
  {
    id: 5,
    slug: "maison-adidogome",
    name: "Maison Adidogome",
    city: "Lomé - Adidogome",
    price: "38 000 000 FCFA",
    surface: "120 m²",
    rooms: "4 pièces",
    status: "À vendre",
    gradient: G.e,
    shots: [G.e, G.c, G.d],
    desc: "Maison plain-pied lumineuse avec véranda. Quartier dynamique, accès rapide au centre-ville.",
  },
  {
    id: 6,
    slug: "duplex-hedzranawoe",
    name: "Duplex Hedzranawoé",
    city: "Lomé - Hedzranawoé",
    price: "62 000 000 FCFA",
    surface: "180 m²",
    rooms: "5 pièces",
    status: "À vendre",
    gradient: G.f,
    shots: [G.f, G.b, G.a],
    desc: "Duplex moderne deux niveaux, idéal famille nombreuse. Garage, cour intérieure et jardin.",
  },
];

export interface CarouselItem {
  id: number;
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

export const houseCarouselItems: CarouselItem[] = houses.map((h) => ({
  id: h.id,
  name: h.name,
  slug: h.slug,
  gradient: h.gradient,
  line2: h.price,
  ctaLabel: "Voir les détails",
  payload: h,
}));
