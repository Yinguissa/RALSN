// Identité du réseau. Modifier ici le nom, les coordonnées et les liens :
// tout le site lit ces valeurs.
export const SITE = {
  shortName: 'RALSN',
  name: 'Réseau Africain des Leaders de la Santé Numérique',
  tagline: 'Les responsables de la santé numérique du continent, réunis.',
  email: 'contact@ralsn.org',
  phone: '[TÉLÉPHONE]',
  headquarters: '[SIÈGE]',
  currency: 'USD',
  memberGoal: 55,
  year: 2027,
  social: {
    linkedin: '#',
    x: '#',
    youtube: '#',
  },
} as const;

export const SUB_REGIONS = [
  'Afrique du Nord',
  "Afrique de l'Ouest",
  'Afrique centrale',
  "Afrique de l'Est",
  'Afrique australe',
] as const;

export type SubRegion = (typeof SUB_REGIONS)[number];
