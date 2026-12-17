---
title: Deployment architecture
sidebar_label: Deployment architecture
sidebar_position: 1
description: Modules, deployments, Helm releases, datastores, and communication paths of Hanas Data Platform on Kubernetes.
---

Hanas Data Platform packages many services into Helm releases on Kubernetes, with Keycloak as the shared identity source. Each deployment selects a set of modules; that selection decides both which releases are installed and which menus Hanas Console shows.

## Modules and deployments

Helmfile reads `modules` to enable supported releases and set `MODULES` for Hanas Console.

| Module | Services | Console menu |
|---|---|---|
| `governance` | Hanas Catalog (API, runner, PostgreSQL) | **Data Governance** |
| `ontology` | Ontology API, graph-worker, PostgreSQL pgvector, Redis | **Ontology** |
| `agent` | Kapas, PostgreSQL pgvector, Redis | **AI Agent** |
| `analytics` | Apache Superset, PostgreSQL, Redis, PAT Job | **Analytics** |
| `dbt` | dbt runner, PostgreSQL, Redis | **dbt Studio** |
| `pipeline` | Bundled dbt runner or a separately deployed orchestrator and Temporal | **Pipelines** |
| `compute` | Compute container in the dbt runner pod, Spark Operator, namespace `hanas-compute` | **Compute Engine** |
| `ingestion` | Ingestion service and PostgreSQL | **Ingestion Flows** |
| `maintenance` | Separately deployed `table-maintenance`, scheduler, optimizer and PostgreSQL | **Table maintenance** |

The core includes Federated Query, Keycloak, Hanas Console and User API. You can reuse existing core services. Set `modules: []` to retain only the core interface.

The `lite` profile selects `governance`, `ontology`, `agent`, `analytics`, and `dbt`. It excludes Compute, Ingestion, and Pipeline. The profile uses the same chart set and includes overrides for namespaces, hosts, sizing, and the Iceberg catalog management UI image.

A module that is not in the package does not need its services deployed. Hanas Console hides the menu, does not load the page, and the Console nginx returns `503` for that module's API prefix, so no request reaches the missing service.

:::note Condition

`compute` automatically enables dbt runner and deploys Spark Operator when using the bundled Compute service. Pipeline in dbt runner needs a dbt Studio or Compute project.

Helmfile has no release for `maintenance` and rejects this ID in `modules`. Use [separate Console configuration](configuration.md) after deploying the maintenance services. The monitoring stack for **Platform health** also runs outside helmfile.

:::

## Components and communication paths

```mermaid
flowchart TB
  U["Browser"] --> G["APISIX or the expose gateway"]
  G --> C["Hanas Console and nginx"]
  G --> K["Keycloak"]
  G --> B["Apache Superset"]
  G --> A["Kapas"]
  G --> P["Catalog admin UI"]
  C --> Q["Federated Query"]
  C --> UA["User API"]
  UA --> K
  UA --> Q
  C --> O["Ontology API and graph-worker"]
  C --> D["dbt runner and Compute"]
  C --> H["Hanas Catalog"]
  C --> I["Ingestion"]
  O <--> A
  B --> Q
  D --> Q
  D --> SP["Spark Operator and Spark runs"]
  Q --> Z["ZooKeeper"]
  Q --> S["MinIO or S3"]
  Q --> L["Iceberg catalog"]
  K --> PK["Keycloak PostgreSQL"]
  O --> PO["PostgreSQL pgvector and Redis"]
  A --> PA["PostgreSQL pgvector and Redis"]
  B --> PB["PostgreSQL and Redis"]
  D --> PD["PostgreSQL, Redis, and PVCs"]
  H --> PH["Hanas Catalog PostgreSQL"]
  I --> PI["PostgreSQL and state PVC"]
  L --> PL["Catalog PostgreSQL"]
```

The diagram shows the main communication paths for a configuration with optional modules and features.

The helmfile declares always-installed releases plus those enabled by a module or infrastructure feature. Release count does not equal pod count, because one release can hold several workloads and datastores.

| Group | Main workloads | Sample namespace |
|---|---|---|
| Identity | Keycloak, PostgreSQL, and the seed Job | `keycloak-dp` |
| Query | Master coordinator, coordinator, executor, ZooKeeper, bootstrap | `dataplatform` |
| Interface | Console UI and User API | `dataplatform` |
| Object storage | Standalone MinIO | `hanas-minio` |
| Iceberg catalog | Catalog API, PostgreSQL and administration UI | Configured catalog namespace |
| BI | Superset web, worker, Celery beat, PostgreSQL, Redis, PAT Job | `superset-dp` |
| Ontology | API, graph-worker, migration Job, PostgreSQL pgvector, Redis | `ontology` |
| AI | Kapas, PostgreSQL pgvector, Redis | `kapas` |
| Transformation | dbt runner, Compute, PostgreSQL, Redis, PVCs | `dbt-studio` |
| Compute | Spark Operator and per-run Spark workloads | `hanas-compute` |
| Metadata | Hanas Catalog API, runner, PostgreSQL | `hanas-catalog` |
| Ingestion | Ingestion service and PostgreSQL | `ingestion` |
| Gateway | nginx edge for deployments without a gateway | `dataplatform` |

## Maintenance and monitoring services

Console forwards `/maintenance-api/` to `table-maintenance`. The service checks the Federated Query session and writes schedules to table properties through Iceberg REST or Hive Metastore. Optimizers rewrite files in object storage and commit to the catalog. Include scheduler configuration and the PostgreSQL audit log in backups.

For [Platform health](health-checks.md), User API queries Prometheus and manages silences through Alertmanager. Console reads run outcomes directly from module APIs using the viewer’s permissions.

## Compute in the dbt runner pod

Compute runs in its own container alongside dbt runner. The two containers share the workspace and storage PVCs and use the same Service on different ports.

```mermaid
flowchart LR
  UI["Hanas Console"] -->|"/dbt-runner/"| S["dbt runner Service :8080 and :8081"]
  UI -->|"/compute-api/"| S
  S --> R["dbt-runner container :8080"]
  S --> CC["hanas-compute container :8081"]
  CC -->|"in-cluster token"| K8S["API server"]
  K8S --> SP["SparkApplication"]
  SP --> EX["Driver and executors"]
  EX --> Q["Federated Query and Iceberg catalog"]
```

The Compute container uses the `compute-runner` ServiceAccount created by the chart, takes an in-cluster token, and needs no kubeconfig. The pod sets `automountServiceAccountToken: false`; the token is mounted only into the Compute container, so user dbt code running in the runner container cannot read it. That is the main security boundary between the two containers.

## Public and internal networks

Application Services default to ClusterIP. PostgreSQL, Redis, and the graph-worker serve internal traffic; regular users do not need a public route to them.

Browsers use public domain names for sign-in, callbacks, iframes, and application UIs. Backends typically use Service DNS to call APIs, fetch JWKS, or reach datastores.

There are two ways to expose services:

- **Existing gateway:** enable `features.apisixRoutes`; the Job in the `apisix-routes` release PUTs upstreams and routes for each public host into the APISIX Admin API.
- **No gateway:** set `edge.node` and `gatewayIP`; the `<console>-expose` release runs nginx with `hostNetwork` on one node and splits routes by host name.

Both use `*.svc.cluster.local` FQDNs as upstreams, because the gateway resolver does not use the pod search domain.

Hanas Console generates all of its nginx proxies at container start from the `MODULES` list and URL variables. Each request re-resolves DNS, so a missing Service only makes that prefix return `502`; nginx keeps running. That is why you no longer need separate routes for Ontology, dbt, Hanas Catalog, Ingestion, or Compute with the current Console.

Superset and Kapas still need to reach the public Keycloak domain from inside the pod. The installer adds hostAliases via `gatewayIP` for that path, but it does not replace DNS on user machines.

For a local Federated Query installation, Console and the bootstrap Job use headless DNS to keep OAuth on the coordinator that issued the state. For an existing service, Console signs in through [token exchange](identity.md). For HTTPS gateways, the proxy uses the destination hostname for Host and SNI so the gateway can select the correct route and certificate.

## Deployment order

```mermaid
flowchart LR
  K["Keycloak"] --> S["Seed realm and clients"]
  S --> Q["Federated Query"]
  M["MinIO or S3 ready"] --> Q
  M --> P["Iceberg catalog when enabled"]
  P --> B["Identity, PAT, and source bootstrap"]
  Q --> B
  B --> PAT["PAT Job"]
  PAT --> BI["Superset, if enabled"]
  B --> O["Ontology"]
  BI --> O
  B --> D["dbt runner, if enabled"]
  D --> H["Hanas Catalog, if enabled"]
  B --> H
  O --> C["Hanas Console"]
  D --> C
  H --> C
  O --> A["Kapas, if enabled"]
  B --> I["Ingestion, if enabled"]
  D --> SP["Spark Operator, if Compute is enabled"]
```

Helmfile uses `needs` to order applies, combined with each release's wait settings. Helmfile declares Console as waiting for Ontology, Hanas Catalog, and dbt runner so those Services exist before Console starts. Superset uses its own migration and gate mechanism with `wait: false` at release level.

:::caution Current limitations

A completed apply does not prove Superset web, worker, and Celery beat are Ready. You must check the workloads and run functional tests after deployment.

:::

## Durable data and recovery boundaries

Each application has its own PostgreSQL, so no single database holds all platform state. Ontology and Kapas use pgvector; recovery must preserve the right extension.

Federated Query uses object storage and metadata on a PVC. dbt keeps storage, workspace, and Git SSH data on PVCs. Ingestion persists engine state in its work directory. The Iceberg catalog's PostgreSQL database stores pointers to table metadata in object storage.

The dbt runner has a nightly `pg_dumpall` CronJob that writes to a dedicated backup PVC and keeps 14 days by default. Kapas has a similar CronJob but it is disabled in the sample configuration. A dump inside the same cluster is not enough to recover from cluster loss, so copy it out.

## Components outside the installer

StorageClass, APISIX, DNS, TLS, and the backup system must be deployed separately. Some Kapas integrations depend on knowledge, skill, TTS/STT services; Ontology needs a 1024-dimension embedding provider.

:::note Condition

Compute needs the dbt runner, Spark Operator, a Spark image, a Compute image, and permission to create the corresponding Kubernetes resources. AI services outside the cluster must be configured with the deployment's endpoints.

:::

Do not infer HA from raising replicas per application. With RWO PVCs, shared state, and single-instance databases, a topology change needs its own design and testing.

## Next

- [Size CPU, RAM, and PVCs](requirements.md).
- [Install in dependency order](install.md).
- [Set up the gateway and domains](gateway.md).
- [Identify data to back up](backup-recovery.md).
