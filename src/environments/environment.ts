export const environment = {
  production: false,
  apiUrl: 'http://localhost:8888/api',  // Point vers le Gateway (port 8888)
  keycloakUrl: 'http://localhost:8080',  // URL du serveur Keycloak
  keycloakRealm: 'event-platform-realm',
  keycloakClientId: 'front-end-angular',
  keycloakClientSecret: 'PWP2gkT3QiGN7Ksa6jvdm7VOOS0y8jmu', // Ajoutez le secret du client ici
  keycloakRedirectUri: 'http://localhost:4200/', // URL de redirection après l'authentification
};
