---
title: Configuration reference
sidebar_label: Configuration
sidebar_position: 4
description: Modules, infrastructure features, main operational parameters, and secret key names in the Hanas Data Platform installer.
---

This page describes the configuration keys for the Hanas Data Platform installer. The examples use installer settings.

## Configuration sources

The `default` environment loads `environments/images.yaml`, `environments/local.yaml`, and `environments/secrets.yaml` in order. The `deployment` environment loads the first two files, then the deployment configuration and its own secrets file. Later layers take precedence.

Internal and public URLs are derived from `hosts`, `scheme`, release names, and namespaces; override via `urls.*` only when needed. Derivation keeps the two URL layers consistent when you rename a namespace.

## Modules

Helmfile uses `modules` to select releases and Console menus. It accepts `governance`, `ontology`, `agent`, `analytics`, `ingestion`, `pipeline`, `dbt` and `compute`. Configure `maintenance` separately in Console.

| Id | Releases installed | Notes |
|---|---|---|
| `governance` | Hanas Catalog, PostgreSQL | Needs `hanasCatalog.*` secrets. |
| `ontology` | Ontology API, graph-worker, PostgreSQL, Redis | Needs a 1024-dimension embedding provider. |
| `agent` | Kapas, PostgreSQL, Redis | Needs PostgreSQL, Redis, JWT, and credentials. |
| `analytics` | Superset, PostgreSQL, Redis, PAT Job | Self-installed Superset requires a self-installed Federated Query deployment. |
| `dbt` | dbt runner, PostgreSQL, Redis | Console gets the dbt URL; Hanas Catalog gets it when enabled. |
| `pipeline` | dbt runner | Helm does not install the orchestration service; the legacy engine in the dbt runner is used. |
| `compute` | dbt runner, Compute container, Spark Operator, and Spark namespace | Enables dbt runner automatically and requires the Spark and Compute images. |
| `ingestion` | Ingestion service, PostgreSQL | Requires the image, encryption key, and database password. |
| `maintenance` | No release | Deploy `table-maintenance`, scheduler, optimizer and PostgreSQL separately. |

When `modules` is present, helmfile derives the corresponding module switches in `features`. The three infrastructure features listed below keep their configured values.

If `modules` is absent, helmfile derives the Hanas Console modules from `features`. `modules: []` keeps the core interface.

:::caution Current limitations

The installer does not deploy the orchestration service or Temporal. Pipeline in dbt runner runs within a dbt Studio or Compute project. When selecting `pipeline`, select at least one of those two modules to use the bundled engine.

:::

### Configuration outside helmfile

:::note Conditions

Helmfile rejects `maintenance` in `modules`. After [deploying the services separately](install.md), set these variables. On Helm installs, the chart regenerates the Console `MODULES` value on every sync, so set it through `valueOverrides.console` in the environment file instead of editing the container by hand.

:::

| Component | Variable | Setting |
|---|---|---|
| Console | `MODULES` | Include `maintenance` in the comma-separated list, for example `governance,ingestion,maintenance`. An empty variable enables all modules. Helmfile translates `modules: []` to `none` for the core only. |
| Console | `MAINTENANCE_URL` | Maintenance API root URL. Omit `/maintenance-api` when pointing directly to the service. |
| Console | `COMPUTE_SERVICE_URL` | Compute base URL. Retain `/compute-api` when using another Console gateway. |
| Console | `ORCHESTRATOR_ENABLED`, `ORCHESTRATOR_URL` | Set `true` and the service URL for standalone Pipelines with Temporal. Keep `DBT_RUNNER_URL` configured. |
| User API | `PROMETHEUS_URL` | Prometheus URL for [Platform health](health-checks.md). Leave empty when monitoring is unavailable. |
| Table Maintenance | `INVENTORY_INTERVAL` | Full scan interval, default `PT30M`. Selecting a namespace reads the list directly. |
| Local optimizer | `OPTIMIZER_PARALLELISM`, `OPTIMIZER_MEMORY`, `OPTIMIZER_MEM_LIMIT` | Parallel tasks, heap in MB and container memory limit in the Compose configuration. |

## Infrastructure features

Infrastructure features are not modules and always live under `features`.

| Key | Default | Effect and conditions |
|---|---|---|
| `minio` | `true` | Installs MinIO with a locally installed Federated Query deployment. If MinIO is disabled in that configuration, configure external object storage. |
| Iceberg catalog | Disabled | Installs the catalog and its PostgreSQL database. The bootstrap Job registers a source in the local Federated Query deployment. |
| `apisixRoutes` | `false` | Runs the Job that creates APISIX upstreams and routes. Needs `apisix.adminUrl` and `apisix.adminKey`. |

Partial infrastructure configuration. The Iceberg catalog defaults to disabled.

```yaml
features:
  minio: true
  apisixRoutes: false
```

Before disabling a feature, check which releases will be removed, the PVC retention policy, and the backups.

## Using existing systems

The `existing` block replaces a service with a running system instead of installing a new one. A service declared here is not deployed; Console and self-installed services point at its URL. The module must still be listed in `modules` for Console to show the menu.

| Key | URL shape | Notes |
|---|---|---|
| `keycloak` | Keycloak root URL | The realm must exist. Optional seeding uses `keycloakSeed.existingRealm.enabled`. |
| Federated Query and sign-in client | Federated Query root URL and client ID | Use a public PKCE client. The first token audience must match the External Token Provider configuration. |
| `userApi` | Root serving `/user-api/` | The Console proxy preserves the prefix. |
| `catalog` | Root serving `/catalog-api/` | The Console proxy preserves the prefix. Requires `governance`. |
| `ontology` | Ontology API root | Replaces `/ontology-api`. |
| `kapas` | Kapas root including `/api` | Needs the `agent` module. |
| `superset` | Superset root | Used for both browser and server. |
| `dbtRunner` | dbt runner base URL | For a service behind a Console, use a URL ending in `/dbt-runner`. |
| `compute` | Base URL serving `/compute/` and `/sse/compute-runs/` | For a service behind a Console, use a URL ending in `/compute-api`. |
| `ingestion` | Ingestion base URL | For a service behind a Console, use a URL ending in `/ingest-api`. |

Example using an existing Federated Query deployment and a sign-in client already configured in Keycloak:

```yaml
existing:
  federatedQuery: https://query.example.com
  federatedQueryLoginClient: console-query-login
```

When reusing an existing Federated Query deployment, disable the installer-managed Iceberg catalog and reuse Superset or omit `analytics`. The catalog bootstrap and Superset PAT Jobs rely on a locally installed Federated Query deployment.

If you enable `compute` and reuse dbt runner, also set `existing.compute`. You can deploy only the Console UI workload by reusing the core services and all services for the selected modules. Configure the gateway and identity for those services using [Authentication and SSO](identity.md).

## Main operational parameters

| Group | Default | Meaning |
|---|---|---|
| `scheme`, `hosts.*`, `gatewayIP` | `http`, site-specific hosts | Determine the public issuer, redirects, browser URLs, and hostAliases. |
| `edge.node`, `edge.port` | Omitted in the default configuration | Enables the nginx gateway when `edge` is present; port 80 if omitted. |
| `apisix.adminUrl`, `apisix.idPrefix` | Site-specific URL, empty prefix by default | Admin API and ID prefix used by the route Job. |
| `realm` | `data-platform` | One Keycloak realm shared by the platform. |
| `clients.*` | See [Authentication and SSO](identity.md) | Client IDs per application. The Kapas client is case-sensitive. |
| `rbacClients.*` | Inherits `clients.*` | Selects the role-holding client for Federated Query, Superset, and Kapas. |
| `urls.*` | Empty | Use derived URLs. Do not put Service DNS into browser URLs. |
| `storageClass` | `longhorn` | Must exist before installation. |
| `externalS3.*` | MinIO endpoint in the default configuration | Object storage connection. The Iceberg catalog bucket is configured separately. |
| `minio.size` | `10Gi` | Small on purpose for installer checks; raise for real data. |
| `imageRegistry` | Empty | Internal registry for offline installs. Must be a host without a scheme. |
| `mirrors.pipIndexUrl`, `mirrors.dbtPackageHubUrl` | Empty | Package mirrors for user code in dbt and Kapas. |
| `keycloakSeed.enabled` | `true` | Disabling on a fresh install skips the realm seed Federated Query needs. |
| `keycloakSeed.existingRealm.enabled` | `false` | Runs seed in client/role mode against an existing realm. |
| `keycloakSeed.groupsClaim` | `true` | Adds the `groups` claim (full path); used when sharing an ingestion flow with a group. |
| `keycloakSeed.translations.enabled` | `true` | Loads vi/en translations into Realm Localization; keys in the file overwrite manual edits on every Job run. |
| `keycloakSeed.compositeAdmin.skipClients` | Empty | Folds every client role into the `admin` realm role by default; not least privilege. |
| `dbtRunner.maxConcurrentRuns` | `10` | Concurrent dbt run limit. |
| `dbtRunner.backup` | `enabled: true`, `30 2 * * *`, keep 14 days | `pg_dumpall` CronJob for the dbt and Compute database on a `4Gi` PVC. |
| `dbtRunner.logLevel` | `DEBUG` | dbt runner log level. |
| `compute.admissionPolicies` | `true` | Needs Kubernetes 1.30; set `false` on older clusters. |
| `compute.env` | Empty | Additional environment variables for the Compute container. The chart supplies its in-cluster ServiceAccount. |
| `hanasCatalog.maxConcurrentRuns` | `4` | Hanas Catalog runner concurrency. |
| `hanasCatalog.workerEnabledTypes` | Four source types in the sample configuration | Selects the source types the runner processes. |
| `hanasCatalog.dbtStudioClientId` | Empty | Needed when Hanas Catalog runs dbt sources on a schedule. |
| `ingestion.workerThreads` | `2` | Worker threads in the Ingestion pod. |
| `ingestion.dltBucketUrl` | `s3://warehouse/lake` | Default storage root for the dlt engine. |
| `ontology.allowDestructiveMigrations` | `false` | Applies only to migrations the app marks destructive; does not block every delete. |
| `ontology.embeddings.baseUrl`, `.model` | OpenRouter, bge-m3 | 1024-dimension embedding endpoint; admin values in the UI win. |
| Ontology `api.workers` | `4` | Affects database connections and memory. |
| Iceberg catalog | See the YAML example below | The management UI is off by default. Enabling it requires a hostname, image, and SSO configuration. |
| `kapas.defaultModel` | Empty | Provider, model, and base URL preset at install. Applies only when no active model exists. |
| `kapas.externalServices.*` | Site-specific | Replace knowledge, skill, TTS, and STT endpoints with the endpoints for your site. |
| Kapas web | 1 replica, RWO PVC | Holds shared state; do not raise replicas casually. |
| Kapas mode, cookie secure, TLS acknowledgement | `development`, `false`, `false` | Must change together for HTTPS production. |

Child keys of the Iceberg catalog section used by the Federated Query bootstrap Job. See the installer's sample environment file `environments/deployments/example.yaml` for the section name and placement.

```yaml
  catalog: lakehouse
  bucket: lakehouse
  federatedQuerySource: Lakehouse
  dbtNamespace: dbt
  console: false
```

When you enable the management UI, set its host and image as described in [API gateway and domains](gateway.md).

```yaml
federatedQueryBootstrap:
  localAdmin:
    username: query-local-admin  # choose a name distinct from the SSO administrator
  patMaxDays: 36525          # maximum PAT lifetime, separate from each token's lifetime
federatedQueryPat:
  secretName: superset-federated-query-pat   # Secret written by the Job, read by Superset
```

The PAT Job supplies the Secret a local Superset installation uses to connect to Federated Query.

## Sizing per environment

The sizing block overlays Federated Query chart values when present. The lite profile has overrides for a development environment.

```yaml
federatedQuerySizing:
  coordinatorReplicas: 0          # 0 = master coordinator only
  executorReplicas: 2
  masterCoordinator:
    requests: { cpu: "2", memory: 8Gi }
    limits: { cpu: "4", memory: 16Gi }
  executor:
    requests: { cpu: "2", memory: 8Gi }
    limits: { cpu: "4", memory: 16Gi }
  commandPoolSize: 4              # parallel planning slots
```

Measure planning wait time and concurrent load before changing the pool size. The value in the example demonstrates the syntax.

`valueOverrides` overlays arbitrary chart values per release, applied last:

```yaml
valueOverrides:
  superset: { supersetWorker: { replicaCount: 2 } }
  kapas:    { web: { resources: { requests: { cpu: 500m } } } }
```

## Secret key names

The block below lists key names in the deployment secret file. Never store values in Git or documentation.

```yaml
# Client credentials
clientSecrets: [federatedQuery, superset, bootstrap, ontology, kapas, dbt]
# Keycloak
keycloak: [masterAdminPassword, appAdminPassword, existingAdminPassword, db.password, db.postgresPassword]
# Federated Query and S3
federatedQuery: [authPassword, s3AccessKeyID, s3AccessKeySecret, licenseKeyB64]
# Ontology
ontology: [postgresPassword, embeddingApiKey, graphWorkerSharedSecret, federatedQueryPat]
# Superset
superset: [secretKey, guestTokenJwtSecret, postgresPassword, password]
# Kapas
kapas: [postgresPassword, redisPassword, jwtSecret, defaultModelApiKey, authPassword, hanasPassword, kpServiceToken, braveApiKey, vnstockApiKey]
# dbt
dbtRunner: [appEncryptionKey, postgresPassword, postgresAdminPassword, redisPassword]
# Hanas Catalog
hanasCatalog: [databasePassword, appEncryptionKey, federatedQueryServicePat, dbtStudioClientSecret]
# Iceberg catalog
# databasePassword, rootClientSecret, tokenSecret
# Ingestion
ingestion: [databasePassword, appEncryptionKey]
# APISIX
apisix: [adminKey]
```

These groups cover client credentials, Keycloak, Federated Query and S3, Ontology, Superset, Kapas, dbt, Hanas Catalog, the Iceberg catalog, Ingestion and the gateway. Also check the Hanas Catalog token in the Ingestion secret configuration.

Some keys are needed only with the matching feature, such as the Hanas Catalog PAT for scheduled sources or `kapas.defaultModelApiKey` when a default model is set. Conversely, helmfile checks `clientSecrets` for every declared client, so do not delete a whole group without checking.

Constraints to remember:

- Kapas and dbt PostgreSQL and Redis passwords may only use `A-Za-z0-9._~-`, because they appear in connection URLs.
- Superset secrets must not contain a double template opener, because the chart passes values through `tpl`.
- The Superset PostgreSQL server password and the application password both come from `superset.password`; the admin password is a different key.
- Preserve the Iceberg catalog administrator credential and internal token signing key with the recovery configuration.
- Encryption keys must stay with the database they were created for.

## Configuration checks at render

Helmfile stops before apply on invalid configuration. Common codes:

| Code | Cause |
|---|---|
| A2 | A secret is still `CHANGE-ME` or empty. |
| A12 | The composite admin realm role is missing from the created roles list. |
| A13 | A URL used by a checked local integration violates the internal DNS or browser URL rule. |
| A14 | The Superset release name lacks `superset`, or `nameOverride` is set. |
| A15 | A password used in a connection URL has characters outside the allowed set. |
| A16, A17, A18 | Hanas Catalog, Ingestion, or Compute is enabled without image tags. |
| A19 | `apisixRoutes` is on but `apisix.adminUrl` is empty. |

## Next

- [Install with helmfile](install.md).
- [API gateway and domains](gateway.md).
- [Authentication and SSO with Keycloak](identity.md).
