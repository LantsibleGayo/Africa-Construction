-- Index pour accélérer les listes admin et le site public
create index if not exists maisons_statut_created_idx on maisons (statut, created_at desc);
create index if not exists maisons_slug_idx on maisons (slug);
create index if not exists realisations_annee_idx on realisations (annee desc);
create index if not exists realisations_slug_idx on realisations (slug);
