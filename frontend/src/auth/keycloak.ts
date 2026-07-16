import Keycloak from "keycloak-js";

const keycloak = new Keycloak({
  url: "http://localhost:8080",
  realm: "gem-traceability",
  clientId: "gem-traceability-web",
});

export default keycloak;
