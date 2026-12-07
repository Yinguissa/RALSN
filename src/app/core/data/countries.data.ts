import { SubRegion } from '../config/site.config';

// Les 55 États membres de l'Union africaine, rangés par sous-région.
const BY_REGION: Record<SubRegion, string[]> = {
  'Afrique du Nord': ['Algérie', 'Égypte', 'Libye', 'Maroc', 'Mauritanie', 'République arabe sahraouie démocratique', 'Tunisie'],
  "Afrique de l'Ouest": ['Bénin', 'Burkina Faso', 'Cabo Verde', "Côte d'Ivoire", 'Gambie', 'Ghana', 'Guinée', 'Guinée-Bissau', 'Liberia', 'Mali', 'Niger', 'Nigeria', 'Sénégal', 'Sierra Leone', 'Togo'],
  'Afrique centrale': ['Burundi', 'Cameroun', 'Centrafrique', 'Congo', 'Gabon', 'Guinée équatoriale', 'République démocratique du Congo', 'Sao Tomé-et-Principe', 'Tchad'],
  "Afrique de l'Est": ['Comores', 'Djibouti', 'Érythrée', 'Éthiopie', 'Kenya', 'Madagascar', 'Maurice', 'Ouganda', 'Rwanda', 'Seychelles', 'Somalie', 'Soudan', 'Soudan du Sud', 'Tanzanie'],
  'Afrique australe': ['Afrique du Sud', 'Angola', 'Botswana', 'Eswatini', 'Lesotho', 'Malawi', 'Mozambique', 'Namibie', 'Zambie', 'Zimbabwe'],
};

export const COUNTRIES = Object.entries(BY_REGION)
  .flatMap(([region, names]) => names.map((name) => ({ name, region: region as SubRegion })))
  .sort((a, b) => a.name.localeCompare(b.name, 'fr'));
