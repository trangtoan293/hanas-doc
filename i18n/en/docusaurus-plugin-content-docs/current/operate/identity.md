---
title: Authentication and SSO with Keycloak
sidebar_label: Authentication and SSO
sidebar_position: 6
description: Realm, clients, roles, mappers, token exchange, and how to tell public URLs from internal URLs in Keycloak.
---

Hanas Data Platform uses Keycloak to issue identities for Hanas Console and its services. This page is for administrators configuring realms, clients, application permissions, and sign-in through the gateway.

## Realm and administrator accounts

The sample configuration uses the `data-platform` application realm. Keycloak administrators use the `master` realm to administer Keycloak. The application administrator uses the application realm to sign in to the Console and authorized modules.

For a local Keycloak installation, the seed Job prepares the realm, clients, roles, and application administrator. If you leave this account's email empty, the installer derives it from the username and Console hostname domain. Set an explicit email if your identity setup requires a verified address. The seed Job can import Vietnamese and English translations into the realm. When enabled, it reapplies the bundled translation keys each time the Job runs.

## Clients and application permissions

| Client or client group | Purpose |
|---|---|
| Console UI client, `odc` by default | Public browser client. |
| Federated Query OAuth client, `hd` by default | Confidential client with a callback to the Console. |
| `bootstrap` | Client used by the bootstrap Job. |
| `superset` and the Kapas client | Application sign-in clients. The Kapas client ID is case sensitive. |
| `ontology-web` and `ontology` | Browser client and token exchange client. |
| `dbt` | Holds dbt and Compute roles. The seed configures token exchange when the corresponding client secret is present. |
| `data-governance` | Holds Hanas Catalog roles. |
| Iceberg catalog management UI client | Public PKCE client. The seed adds it when both the catalog and management UI are enabled. |

:::note Conditions

Assign the roles for the enabled modules. Some applications use a separate role-holding client and login client. See the keys in the [configuration reference](configuration.md).

:::

| Component | Role or condition |
|---|---|
| Ontology | `ontology-viewer`, `ontology-editor`, `ontology-admin`. Use realm roles or roles on the configured application client. |
| dbt | `dbt-viewer`, `dbt-editor`, `dbt-admin`. |
| Compute | `compute-user` or `compute-admin`, plus the dbt permissions needed for project operations. |
| Hanas Catalog | `data-governance-viewer`, `data-governance-editor`, `data-governance-admin`. Asset visibility also depends on data permissions. |
| Ingestion | `ingest-viewer`, `ingest-admin`. Flow permissions also depend on ownership and sharing. |
| Table Maintenance | The `maintenance-viewer` realm role reads all catalogs. `maintenance-admin` manages catalogs, schedules, optimizers and rollback. Other users edit schedules with table-level `ALTER`. |
| Platform Health | Federated Query `ADMIN` or `dbt-editor`, `dbt-admin`, `compute-user`, `compute-admin` on the dbt client or realm. Only Federated Query `ADMIN` can silence alerts. |
| Superset | `superset_admin` maps to Admin and `superset_user` maps to Gamma in the installer configuration. |
| Iceberg catalog management UI | The `service_admin` role provides administration. The user needs a principal matching `preferred_username` and an appropriate catalog principal role. |

By default, the seed Job adds client roles to the composite `admin` realm role. Review its grants and the `keycloakSeed.compositeAdmin.skipClients` exclusions before assigning this role. When enabled, the `groups` mapper puts full group paths in tokens, supporting flows such as sharing an ingestion with a group.

:::note Conditions

For separately deployed maintenance services, verify both realm roles in Keycloak and the token’s `realm_access.roles` claim. The installer does not provision maintenance roles yet. See [User management](user-management.md).

:::

## Sign-in and token exchange

The browser signs in through Keycloak. With a locally installed Federated Query deployment, OAuth is routed through the coordinator that issued the state and returns to the Console. Other applications validate Keycloak tokens against their configured issuer, audience, and roles.

For an existing Federated Query deployment, the installer selects `exchange` mode. Console uses Authorization Code with PKCE and receives the code at `/login/sso/landing` on its own domain. It obtains a Keycloak token and exchanges it for a Federated Query token at `/oauth/token`. If sign-in fails, check the public client’s redirect URI, issuer and first `aud` entry.

Superset uses OAuth for sign-in and can exchange a token with Federated Query under the user's identity. The PAT Job prepares the actor PAT for a local Superset installation. When using Ontology and Kapas together, check exchange permissions and audiences for calls in both directions. In the Console, **Settings** > **Integrations** > **External Tokens** manages external token settings. Personal access tokens are under **Access Tokens** in the account menu.

For platform-managed dbt runner connections, the installer selects token exchange when the public issuer uses HTTPS. For an HTTP issuer, it selects per-user PATs. After signing in, users can open dbt Studio or a related module so that the Console provisions a PAT. Check Federated Query permissions if the connection still fails.

## Reuse an existing Keycloak

Set the Keycloak root URL in `existing.keycloak` and the realm name in `realm`. By default, the deployment uses clients already configured in that realm. If you enable `keycloakSeed.existingRealm.enabled`, the Job uses separate administrator credentials to configure clients and roles. Grant the necessary permissions and review existing clients before enabling it.

For an existing Federated Query deployment, configure the public PKCE client used by the Console's token exchange flow. The first audience must match the engine's External Token Provider. See the example in the [configuration reference](configuration.md).

## Verify URLs and credentials

Use the public URL for issuers, redirect URIs, and browser-side steps. A backend can read JWKS over internal DNS while still validating the public issuer. In the installer configuration, Kapas needs to reach JWKS through the public hostname.

To change the application administrator password managed by the seed Job, update `keycloak.appAdminPassword` in the deployment secrets file and rerun the seed through the deployment procedure. The seed Job can reset the password to the value in this file. Manage the `master` realm password and Federated Query local administrator password through their own lifecycle, then verify sign-in and dependent Jobs.

## Next steps

- [Manage users, groups, and roles](user-management.md)
- [API gateway and domains](gateway.md)
- [Troubleshooting](troubleshooting.md)
