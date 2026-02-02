# Configuration CORS et Authentification Keycloak

## Problème actuel
L'erreur CORS `Access to XMLHttpRequest at 'http://localhost:8888/api/events' from origin 'http://localhost:4200' has been blocked` indique que le **gateway backend (event-gateway-service)** n'envoie pas les headers CORS appropriés.

## Solution requise sur le Backend

Le service `event-gateway-service` (port 8888) DOIT être configuré pour accepter les requêtes CORS du frontend (port 4200).

### Configuration Spring Cloud Gateway (application.properties)

Ajoutez ceci à votre `application.properties` du gateway :

```properties
# CORS Configuration for Spring Cloud Gateway
spring.cloud.gateway.globalcors.cors-configurations.[/**].allowedOrigins=http://localhost:4200
spring.cloud.gateway.globalcors.cors-configurations.[/**].allowedMethods=GET,POST,PUT,DELETE,OPTIONS,PATCH
spring.cloud.gateway.globalcors.cors-configurations.[/**].allowedHeaders=*
spring.cloud.gateway.globalcors.cors-configurations.[/**].exposedHeaders=Authorization,Content-Type
spring.cloud.gateway.globalcors.cors-configurations.[/**].allowCredentials=true
spring.cloud.gateway.globalcors.cors-configurations.[/**].maxAge=3600
```

**OU** via application.yml :

```yaml
spring:
  cloud:
    gateway:
      globalcors:
        cors-configurations:
          '[/**]':
            allowedOrigins: 
              - http://localhost:4200
            allowedMethods:
              - GET
              - POST
              - PUT
              - DELETE
              - OPTIONS
              - PATCH
            allowedHeaders: '*'
            exposedHeaders:
              - Authorization
              - Content-Type
            allowCredentials: true
            maxAge: 3600
```

### Votre configuration actuelle (application.properties)

```properties
spring.application.name=gateway-service
server.port=8888
spring.config.import=optional:configserver:${CONFIG_SERVICE_URL:http://localhost:9999}
spring.main.allow-bean-definition-overriding=true

# OAuth2 Resource Server (JWT Token Validation from Keycloak)
spring.security.oauth2.resourceserver.jwt.issuer-uri=${KEYCLOAK_ISSUER_URI:http://keycloak:8080/realms/event-platform-realm}
spring.security.oauth2.resourceserver.jwt.jwk-set-uri=${KEYCLOAK_JWK_SET_URI:http://keycloak:8080/realms/event-platform-realm/protocol/openid-connect/certs}
spring.security.oauth2.resourceserver.jwt.jws-algorithms=RS256

# Logs pour déboguer
logging.level.org.springframework.security.oauth2.client=DEBUG
logging.level.org.springframework.security.oauth2.resourceserver=DEBUG
logging.level.org.springframework.cloud.gateway=DEBUG

# ⬇️ AJOUTEZ CES LIGNES POUR CORS ⬇️
# CORS Configuration for Spring Cloud Gateway
spring.cloud.gateway.globalcors.cors-configurations.[/**].allowedOrigins=http://localhost:4200
spring.cloud.gateway.globalcors.cors-configurations.[/**].allowedMethods=GET,POST,PUT,DELETE,OPTIONS,PATCH
spring.cloud.gateway.globalcors.cors-configurations.[/**].allowedHeaders=*
spring.cloud.gateway.globalcors.cors-configurations.[/**].exposedHeaders=Authorization,Content-Type
spring.cloud.gateway.globalcors.cors-configurations.[/**].allowCredentials=true
spring.cloud.gateway.globalcors.cors-configurations.[/**].maxAge=3600
```

### Alternative : Configuration Java (CorsConfig.java)

Si vous préférez utiliser une classe de configuration Java :

```java
package com.example.gateway.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsWebFilter;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.Collections;

@Configuration
public class CorsConfig {

    @Bean
    public CorsWebFilter corsWebFilter() {
        CorsConfiguration corsConfig = new CorsConfiguration();
        corsConfig.setAllowedOrigins(Collections.singletonList("http://localhost:4200"));
        corsConfig.setMaxAge(3600L);
        corsConfig.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        corsConfig.setAllowedHeaders(Collections.singletonList("*"));
        corsConfig.setExposedHeaders(Arrays.asList("Authorization", "Content-Type"));
        corsConfig.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", corsConfig);

        return new CorsWebFilter(source);
    }
}
```

## Configuration Frontend (DÉJÀ MISE À JOUR)

✅ L'authentification Keycloak a été configurée :
- **Keycloak OAuth2 Password Flow** intégré dans `auth.service.ts`
- **Intercepteur HTTP** mis à jour pour inclure le token Bearer
- **Token refresh** automatique en cas d'expiration
- **Gestion des erreurs 401/403** optimisée

## Variables d'environnement

Le fichier `environment.ts` contient :
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8888/api',
  keycloakUrl: 'http://localhost:8080',
  keycloakRealm: 'event-platform-realm',
  keycloakClientId: 'front-end-angular',
  keycloakClientSecret: 'PWP2gkT3QiGN7Ksa6jvdm7VOOS0y8jmu',
  keycloakRedirectUri: 'http://localhost:4200/',
};
```

## Configuration Keycloak (déjà validée)

D'après les images de configuration fournies :
- ✅ Client `front-end-angular` configuré
- ✅ Root URL: `http://localhost:4200`
- ✅ Redirect URLs: `http://localhost:4200/*`
- ✅ Web Origins: `http://localhost:4200`
- ✅ Access Type: public

## Prochaines étapes

1. **IMPORTANT** : Ajouter la configuration CORS au gateway backend (`event-gateway-service`)
2. Redémarrer le gateway
3. Tester le login via Keycloak
4. Vérifier que les tokens sont stockés dans localStorage
5. Tester l'appel API `/events`

## Commande pour tester l'API manuellement

```bash
# 1. Récupérer un token depuis Keycloak
curl -X POST "http://localhost:8080/realms/event-platform-realm/protocol/openid-connect/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "client_id=front-end-angular&username=admin&password=admin&grant_type=password"

# 2. Utiliser le token pour appeler l'API
curl -X GET "http://localhost:8888/api/events" \
  -H "Authorization: Bearer <YOUR_ACCESS_TOKEN>" \
  -H "Content-Type: application/json"
```
