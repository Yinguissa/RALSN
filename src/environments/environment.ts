// Production : le front et l'API sont servis par le même domaine (nginx envoie /api vers Spring Boot).
export const environment = {
  production: true,
  apiUrl: '/api',
};
