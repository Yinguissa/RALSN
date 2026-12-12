// Production : front sur Vercel, API sur le VPS (adresse d'essai).
// Quand le domaine RALSN existera, remplacer par https://api.<domaine>/api et redéployer.
export const environment = {
  production: true,
  apiUrl: 'https://ralsn.109-123-243-196.sslip.io/api',
};
