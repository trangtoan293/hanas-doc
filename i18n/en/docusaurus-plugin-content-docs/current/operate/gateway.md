---
title: API gateway and domains
sidebar_label: API gateway
sidebar_position: 5
description: Expose Hanas Data Platform with automatic APISIX routes or an nginx edge, plus domains, forwarded headers, and verification.
---

Hanas Data Platform can use an existing APISIX gateway or nginx that the installer runs on a node. Configure hostnames, access, and callbacks before testing sign-in from a user machine.

## Prepare domain names

| Application | Example hostname | When needed |
|---|---|---|
| Hanas Console | `console.example.com` | Entry point and Console callback. |
| Keycloak | `auth.example.com` | For a local Keycloak installation or when serving existing Keycloak through nginx. |
| Superset | `bi.example.com` | For a local installation. Use the service URL when reusing Superset. |
| Kapas | `agent.example.com` | For a local installation. Use the service URL when reusing Kapas. |
| Iceberg catalog management UI | `iceberg.example.com` | When both the catalog and its management UI are enabled. |

Set domain names in `hosts`. If the public port differs from the HTTP or HTTPS default, keep that port in the public URL and redirect URI. APISIX routes match the hostname without its port.

Prefer the same site and scheme for the Console, Keycloak, and Superset. Console silent SSO and embedded Superset can fail if the browser blocks Keycloak cookies in a cross-site iframe. Configure DNS for user machines and verify the public Keycloak hostname from the pods that call it.

## Use an existing APISIX gateway

:::note Conditions

APISIX must reach the cluster Services. Allow the Job to reach the Admin API from the pod network and supply the Admin key in the deployment secrets file.

:::

1. Enable the route management Job in the deployment file.

   ```yaml
   features:
     apisixRoutes: true
   apisix:
     adminUrl: "http://<APISIX_ADMIN_HOST>:9180/apisix/admin"
     idPrefix: "acme-"
   ```

2. Set the Admin key in the deployment secrets file.

   ```yaml
   apisix:
     adminKey: "<APISIX_ADMIN_KEY>"
   ```

3. Run sync as described in [Install with helmfile](install.md). Check the route Job status before opening the Console.

The Job sends PUT requests for upstreams first and routes second. Use a distinct `idPrefix` for each deployment sharing an APISIX instance. A run can overwrite resources with matching IDs, so inspect existing routes before choosing a prefix.

| Route | Destination |
|---|---|
| Console host | Console UI Service on port 80. |
| Keycloak host | Keycloak Service on port 80 when installed locally. |
| Superset host | Superset Service on port 8088 when installed locally. |
| Kapas host | Kapas Service on port 8088 when installed locally. |
| Kapas API on the Console host | The same Kapas upstream, rewriting `/api/kapas/*` to `/api/*` with priority 10. |
| Iceberg catalog management UI host | Management UI Service on port 8080 when both settings below are enabled. |

```yaml
features:
  polaris: true
polaris:
  console: true
hosts:
  polaris: iceberg.example.com
```

This configuration also requires the management UI image and SSO configuration. See the [configuration reference](configuration.md) and [Authentication and SSO](identity.md).

## Run nginx on a node

Set the node IP and an available port. For example:

```yaml
gatewayIP: "192.0.2.10"
edge:
  node: worker-01
  port: 80
```

The gateway release runs nginx with `hostNetwork`, listens on the configured address and port, and routes by the `Host` header. nginx resolves upstreams at request time using its configured DNS cache. The gateway pod uses the `Recreate` strategy, so replacing it can interrupt access.

For an external Keycloak, `edge.proxyKeycloak: true` allows nginx to serve the realm at the deployment's Keycloak hostname. Confirm that Keycloak accepts the hostname and forwarded headers from the proxy, then inspect the issuer from the URL browsers use.

## Check TLS and routes

APISIX host routes set `X-Forwarded-Proto` from `scheme`. The nginx gateway forwards the scheme of the request it receives, and its sample configuration listens over HTTP. For HTTPS access, configure TLS termination and forwarded headers for your topology. Check redirect URIs, cookie policy, and gateway limits on long-lived connections.

```bash
curl -sS -D - -o /dev/null \
  --resolve "console.example.com:443:<GATEWAY_IP>" \
  https://console.example.com/
```

Inspect the HTTP status, any `Location` header, and the page content to confirm the application. Then sign in from a browser and exercise the enabled embedded applications.

## Troubleshooting

- APISIX Job returns `401` or `403`: check the Admin key and `deployment.admin.allow_admin` configuration.
- Console returns `502`: check the upstream, Service DNS, Ready endpoints, and connectivity from the gateway.
- Sign-in redirects to the wrong host or scheme: compare forwarded headers, the issuer, and the client redirect URI.
- Superset shows a sign-in form in the iframe: check the Console, Superset, and Keycloak sites and the browser cookie policy.

## Next steps

- [Authentication and SSO with Keycloak](identity.md)
- [Health checks and monitoring](health-checks.md)
- [Ports and endpoints](../reference/ports-and-endpoints.md)
