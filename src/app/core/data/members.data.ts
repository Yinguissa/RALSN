import { SubRegion } from '../config/site.config';
import { Member } from '../models';

// Membres d'exemple. Noms, pays et fonctions sont fictifs.
const BASE_MEMBERS: Member[] = [
  { id: 'm1', number: '0001', firstName: 'Aminata', lastName: 'Diallo', title: 'Directrice de la santé numérique', organization: 'Ministère de la Santé', country: 'Guinée', subRegion: "Afrique de l'Ouest", category: 'titulaire', poles: ['gouvernance', 'donnees'], email: 'a.diallo@exemple.org', phone: '[TÉLÉPHONE]', linkedin: '#', bio: 'Pilote la stratégie nationale de santé numérique et le dossier patient partagé.', joinedAt: '2026-11-20', status: 'actif', feeStatus: 'a-jour', color: '#0FA968' },
  { id: 'm2', number: '0002', firstName: 'Kwame', lastName: 'Mensah', title: 'Head of Digital Health', organization: 'Ministry of Health', country: 'Ghana', subRegion: "Afrique de l'Ouest", category: 'titulaire', poles: ['donnees'], email: 'k.mensah@exemple.org', bio: 'Travaille sur l’interopérabilité des systèmes hospitaliers.', joinedAt: '2026-11-20', status: 'actif', feeStatus: 'a-jour', color: '#2F5F8F' },
  { id: 'm3', number: '0003', firstName: 'Fatima', lastName: 'El Amrani', title: 'Directrice des systèmes d’information', organization: 'Ministère de la Santé', country: 'Maroc', subRegion: 'Afrique du Nord', category: 'titulaire', poles: ['gouvernance', 'competences'], email: 'f.elamrani@exemple.org', joinedAt: '2026-11-20', status: 'actif', feeStatus: 'en-retard', color: '#B7791F' },
  { id: 'm4', number: '0004', firstName: 'Jean-Paul', lastName: 'Mbarga', title: 'Coordonnateur santé numérique', organization: 'Ministère de la Santé publique', country: 'Cameroun', subRegion: 'Afrique centrale', category: 'titulaire', poles: ['competences'], email: 'jp.mbarga@exemple.org', joinedAt: '2026-11-20', status: 'actif', feeStatus: 'a-jour', color: '#7A4FA3' },
  { id: 'm5', number: '0005', firstName: 'Grace', lastName: 'Wanjiru', title: 'Director, Digital Health', organization: 'Ministry of Health', country: 'Kenya', subRegion: "Afrique de l'Est", category: 'titulaire', poles: ['donnees', 'partenariats'], email: 'g.wanjiru@exemple.org', joinedAt: '2026-11-20', status: 'actif', feeStatus: 'a-jour', color: '#0A7D4F' },
  { id: 'm6', number: '0006', firstName: 'Thabo', lastName: 'Nkosi', title: 'Chief Information Officer', organization: 'National Department of Health', country: 'Afrique du Sud', subRegion: 'Afrique australe', category: 'titulaire', poles: ['gouvernance'], email: 't.nkosi@exemple.org', joinedAt: '2026-11-21', status: 'actif', feeStatus: 'non-paye', color: '#24507F' },
  { id: 'm7', number: '0007', firstName: 'Moussa', lastName: 'Traoré', title: 'Ancien directeur de l’informatique sanitaire', organization: 'Consultant indépendant', country: 'Mali', subRegion: "Afrique de l'Ouest", category: 'ancien', poles: ['anciens', 'competences'], email: 'm.traore@exemple.org', joinedAt: '2026-11-22', status: 'actif', feeStatus: 'a-jour', color: '#9A3412' },
  { id: 'm8', number: '0008', firstName: 'Aïcha', lastName: 'Ben Salah', title: 'Responsable de la communication', organization: 'Ministère de la Santé', country: 'Tunisie', subRegion: 'Afrique du Nord', category: 'titulaire', poles: ['communication'], email: 'a.bensalah@exemple.org', joinedAt: '2026-11-25', status: 'actif', feeStatus: 'a-jour', color: '#3A4A5C' },
  { id: 'm9', number: '0009', firstName: 'Clarisse', lastName: 'Uwase', title: 'Digital Health Program Manager', organization: 'Rwanda Biomedical Centre', country: 'Rwanda', subRegion: "Afrique de l'Est", category: 'associe', poles: ['donnees', 'competences'], email: 'c.uwase@exemple.org', joinedAt: '2026-12-01', status: 'actif', feeStatus: 'en-retard', color: '#0FA968' },
  { id: 'm10', number: '0010', firstName: 'Paulo', lastName: 'Macuácua', title: 'Diretor de Saúde Digital', organization: 'Ministério da Saúde', country: 'Mozambique', subRegion: 'Afrique australe', category: 'titulaire', poles: ['partenariats'], email: 'p.macuacua@exemple.org', joinedAt: '2026-12-02', status: 'actif', feeStatus: 'a-jour', color: '#B7791F' },
];

// Membres supplémentaires générés pour remplir l'annuaire et tester la pagination (41 au total).
const EXTRA: [string, string, string, SubRegion][] = [
  ['Ousmane', 'Sow', 'Sénégal', "Afrique de l'Ouest"],
  ['Adjoa', 'Kouassi', "Côte d'Ivoire", "Afrique de l'Ouest"],
  ['Chinedu', 'Okafor', 'Nigeria', "Afrique de l'Ouest"],
  ['Mariam', 'Ouédraogo', 'Burkina Faso', "Afrique de l'Ouest"],
  ['Kofi', 'Agbeko', 'Togo', "Afrique de l'Ouest"],
  ['Rokia', 'Maïga', 'Niger', "Afrique de l'Ouest"],
  ['Sylvain', 'Houngbo', 'Bénin', "Afrique de l'Ouest"],
  ['Fatou', 'Jallow', 'Gambie', "Afrique de l'Ouest"],
  ['Mohamed', 'Kamara', 'Sierra Leone', "Afrique de l'Ouest"],
  ['Yasmine', 'Haddad', 'Algérie', 'Afrique du Nord'],
  ['Omar', 'Farouk', 'Égypte', 'Afrique du Nord'],
  ['Mint', 'Ahmed', 'Mauritanie', 'Afrique du Nord'],
  ['Brice', 'Nzouzi', 'Congo', 'Afrique centrale'],
  ['Mireille', 'Ndong', 'Gabon', 'Afrique centrale'],
  ['Patrice', 'Kabeya', 'République démocratique du Congo', 'Afrique centrale'],
  ['Hassan', 'Mahamat', 'Tchad', 'Afrique centrale'],
  ['Divine', 'Niyonzima', 'Burundi', 'Afrique centrale'],
  ['Tsion', 'Bekele', 'Éthiopie', "Afrique de l'Est"],
  ['Joseph', 'Okello', 'Ouganda', "Afrique de l'Est"],
  ['Neema', 'Mollel', 'Tanzanie', "Afrique de l'Est"],
  ['Hery', 'Rakoto', 'Madagascar', "Afrique de l'Est"],
  ['Anil', 'Ramdin', 'Maurice', "Afrique de l'Est"],
  ['Amani', 'Abdallah', 'Comores', "Afrique de l'Est"],
  ['Lindiwe', 'Dlamini', 'Eswatini', 'Afrique australe'],
  ['Tendai', 'Moyo', 'Zimbabwe', 'Afrique australe'],
  ['Mwila', 'Banda', 'Zambie', 'Afrique australe'],
  ['Kagiso', 'Molefe', 'Botswana', 'Afrique australe'],
  ['Ndapewa', 'Shikongo', 'Namibie', 'Afrique australe'],
  ['Chikondi', 'Phiri', 'Malawi', 'Afrique australe'],
  ['Teresa', 'Domingos', 'Angola', 'Afrique australe'],
  ['Mamadou', 'Barry', 'Guinée', "Afrique de l'Ouest"],
];

const TITLES = [
  'Directeur de la santé numérique',
  'Responsable des systèmes d’information sanitaire',
  'Coordonnatrice du dossier patient partagé',
  'Chef de projet télémédecine',
  'Responsable interopérabilité',
  'Conseiller santé numérique du ministre',
];
const POLE_SETS = [['donnees'], ['gouvernance'], ['competences', 'donnees'], ['partenariats'], ['communication'], ['gouvernance', 'partenariats']];
const COLORS = ['#0FA968', '#2F5F8F', '#B7791F', '#7A4FA3', '#0A7D4F', '#24507F', '#9A3412', '#3A4A5C'];
const FEES: Member['feeStatus'][] = ['a-jour', 'a-jour', 'a-jour', 'en-retard', 'a-jour', 'non-paye'];

export const MEMBERS: Member[] = [
  ...BASE_MEMBERS,
  ...EXTRA.map(([firstName, lastName, country, subRegion], i): Member => {
    const n = BASE_MEMBERS.length + i + 1;
    return {
      id: `m${n}`,
      number: String(n).padStart(4, '0'),
      firstName,
      lastName,
      title: TITLES[i % TITLES.length],
      organization: 'Ministère de la Santé',
      country,
      subRegion,
      category: i % 9 === 4 ? 'associe' : i % 11 === 7 ? 'ancien' : 'titulaire',
      poles: POLE_SETS[i % POLE_SETS.length],
      email: `${firstName[0]}.${lastName}`.toLowerCase().normalize('NFD').replace(/[^a-z.]/g, '') + '@exemple.org',
      joinedAt: `2026-12-0${(i % 7) + 1}`,
      status: 'actif',
      feeStatus: FEES[i % FEES.length],
      color: COLORS[i % COLORS.length],
    };
  }),
];
