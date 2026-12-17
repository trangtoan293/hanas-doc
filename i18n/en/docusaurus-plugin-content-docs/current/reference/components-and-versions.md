---
title: Components and versions
sidebar_label: Components and versions
sidebar_position: 3
description: Components of Hanas Data Platform, the images and versions pinned in the installer, and how to record versions during operations.
---

This page lists Hanas Data Platform components and the images declared by the Helm installer. Use these values when comparing versions for an upgrade or a support request.

:::note Scope

These values reflect the Helm configuration reviewed on 17 December 2026. Each deployment can override images, tags and digests.

:::

## Components and roles

| Component | Role |
|---|---|
| Hanas Console | Web interface and reverse proxy to platform APIs. |
| User API | Manages users, groups, and roles and synchronizes them with Federated Query. The Hanas Console chart installs it by default. |
| Federated Query | Executes SQL, manages views and Reflections, and provides a REST API and SQL client endpoints. |
| Platform Health | User API queries Prometheus and manages silences through Alertmanager when configured. |
| Keycloak | Manages identities, single sign-on, and OIDC token issuance. |
| ZooKeeper | Coordinates Federated Query nodes. |
| Initialization Jobs | Seed the Keycloak realm and configure Federated Query. Separate Jobs issue a Superset PAT or configure APISIX routes when required. |

:::note Requirements

The installer uses the `modules` list to select modules and their corresponding entries in Hanas Console. The `existing` configuration can reuse supported services. See the [Configuration reference](../operate/configuration.md).

Helmfile does not yet accept `maintenance` in `modules`. Deploy maintenance and monitoring separately. The Console and User API images pinned below include the [Table Maintenance](../query/table-maintenance.md) and [Platform health](../operate/health-checks.md) screens. They work only after the maintenance service and Prometheus are deployed.

:::

| Module | Components |
|---|---|
| `governance` | Hanas Catalog, including the API and metadata ingestion runner. |
| `ontology` | Ontology API and graph worker. |
| `agent` | Kapas, including agents and tools. |
| `analytics` | Apache Superset. When the installer deploys Superset, the PAT Job requires a Federated Query deployment managed by the same installer. |
| `dbt` | dbt runner for dbt projects, runs, and schedules. |
| `pipeline` | dbt runner for the in-project Pipeline engine. |
| `compute` | Compute in the dbt runner pod, a separate Spark Operator release, and the Apache Spark image used for runs. |
| `ingestion` | The Ingestion service loads data into the lakehouse. It packages OLake and dlt in the same image. |
| `maintenance` | `table-maintenance` API, scheduler, optimizer and PostgreSQL 16 in the separate deployment. |

The installer’s Lite configuration includes `governance`, `ontology`, `agent`, `analytics`, and `dbt`. Compute, Ingestion, and standalone Pipelines are outside this configuration.

:::caution Current limitation

In-project Pipelines require the `dbt` or `compute` module. Standalone Pipelines require a separate deployment of the orchestration service and Temporal, plus Hanas Console configuration for that service.

:::

:::note Requirements

MinIO, the Iceberg catalog, and APISIX route configuration have separate infrastructure switches. The route release registers routes on an existing APISIX instance.

:::

## Pinned images and tags

The example shows tags from `environments/images.yaml`. Repository names use product terminology. Use the installer’s image paths for deployment. The `@sha256:…` suffix pins an image by digest.

```yaml
images:
  consoleUi:
    repository: katalysthub/federated-query-ui
    tag: "20261216-b2abd8e1@sha256:647b7fb0f9d512f4d4144198226d0492b469b6040520664a30562b8b2296de45"
  consoleUserApi:
    repository: katalysthub/federated-query-user-api
    tag: "20261216-b2abd8e1@sha256:a8f2624e79e33f20b7b694dd06e331ead70f27d9fbe629f0ca7274d28ba97d3a"
  federatedQuery:
    repository: nghnhhquang/federated-query
    tag: "26.1.6"
  zookeeper:
    repository: katalyst147/bitnami_zookeeper
    tag: "3.9.5-UBI9-r1"
  federatedQueryInitBase:
    repository: katalyst147/base
    tag: "UBI9.3-r1"
  keycloak:
    repository: katalysthub/keycloak-dataplatform
    tag: "26.3.3-2.2@sha256:a8a8525d558fc672b6e323cde50991585fb9f6134f89ff4b04c7d1deb3224241"
  dpHooks:
    repository: katalyst147/dp-hooks
    tag: "1.3"
  ontologyApi:
    repository: katalysthub/ontology-api
    tag: "20261216-8b591e42@sha256:5926084b7503b6ffe069b76e64f9578b5623ad9240b051abf671dadcbbd579fa"
  ontologyGraphWorker:
    repository: katalysthub/ontology-graph-worker
    tag: "20261126-d9fe93ac@sha256:104aea6fbeba73268399607333661c9e2a538139f59b11878a07703de48487d6"
  superset:
    repository: tranphat2911/superset-kt
    tag: "6.1.0-authlib"
  kapas:
    repository: <kapas-image-repository>
    tag: "20261216-8c47ea58@sha256:a588732b6e4e98700869c3d4be3b16b4d3589fe203a15eca4ea8a4666efb86cb"
  dbtRunner:
    repository: katalysthub/dbt-studio-runner
    tag: "20261216-b2abd8e1@sha256:7f37683cb4eac352eceb1569ed3d1ca0d8342fde635d1c8ae23ef07993c8de3b"
  hanasCompute:
    repository: katalysthub/hanas-compute
    tag: "20261216-b2abd8e1@sha256:b397c0cbff488e405d01748f9d0a9aa730b5d9d4104d9a9e805f142d098ff989"
  computeSpark:
    repository: katalysthub/spark-compute
    tag: "20261216-b2abd8e1@sha256:dec4f4e099c95aae9dd3b90b8e6824152ab24cfa6de18bbca0b5a54eea59bbcf"
  hanasCatalog:
    repository: katalysthub/hanas-catalog
    tag: "20261216-b2abd8e1@sha256:bc3a2f9c7ba02ef187224685d151c7dc60e39833e5aef2550080fce8d9e822b7"
  ingestionService:
    repository: katalysthub/ingestion-service
    tag: "20261216-b2abd8e1@sha256:b48a19d22b8e18bfc4623835ab6d627aef16f0c296932971f63c00ec91f30908"
```

Custom image declarations can include `source.revision` to record the commit used for the build. Use this field to identify the source revision for an image.

:::note Requirements

The Iceberg catalog administration UI needs its own image. Enable the catalog and its UI, then configure the public hostname, repository and tag. To expose it through APISIX, enable `features.apisixRoutes` and configure the [API gateway and domain names](../operate/gateway.md).

:::

## Bundled component versions

| Component | Installer version |
|---|---|
| Federated Query | 26.1.6 |
| Keycloak | 26.3.3, theme image `26.3.3-2.2` |
| Apache Superset | 6.1.0 |
| Apache Spark in the Compute Spark image | 4.1.3 |
| Spark Operator | 2.5.2 |
| Iceberg catalog and bootstrap tool | 1.6.0 |
| ZooKeeper | 3.9.5 |
| OLake in the Ingestion image | v1.2.2 |
| PostgreSQL for Keycloak and dbt runner | 17.6.0 |
| PostgreSQL for Superset | 14.17.0 |
| PostgreSQL for Kapas and Ontology | 16, with pgvector |
| PostgreSQL for Hanas Catalog, Ingestion, and the Iceberg catalog | 16 |
| Redis for Kapas and Ontology | `7-alpine` |
| Redis for Superset and dbt runner | 7.0.10 |

For Kubernetes, Helm, and helmfile version requirements, see [System requirements](../operate/requirements.md).

## Recording versions during operations

1. Record the deployment’s enabled modules, infrastructure switches, and image overrides.
2. Save the approved `helmfile diff` output and the chart version of each release.
3. Record the pod images and image IDs before and after the upgrade. For Compute, also check the Spark pod image if the run is relevant.

Run these commands from the installer directory. Replace `my-deployment` and `dataplatform` with the deployment name and namespace to inspect.

```bash
HANAS_DEPLOYMENT=my-deployment helmfile -e deployment list
helm list -A
kubectl -n dataplatform get pods -o 'custom-columns=NAME:.metadata.name,IMAGES:.spec.containers[*].image,RUNNING_IMAGE_IDS:.status.containerStatuses[*].imageID'
```

After the Hanas Console release syncs successfully, the installer hook prints access URLs and sign-in information. Set `HANAS_PRINT_CREDENTIALS=false` to hide passwords in the output. See [Install with helmfile](../operate/install.md) for deployment configuration, secret preparation, and offline installation.

## Next

- [Upgrade and rollback](../operate/upgrade.md).
- [Ports and endpoints](ports-and-endpoints.md).
- [Support and maintenance](support.md).
