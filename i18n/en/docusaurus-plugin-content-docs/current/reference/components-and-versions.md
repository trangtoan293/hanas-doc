---
title: Components and versions
sidebar_label: Components and versions
sidebar_position: 3
description: Components of Hanas Data Platform, the images and versions pinned in the installer, and how to record versions during operations.
---

This page lists Hanas Data Platform components and the images declared by the Helm installer. Use these values when comparing versions for an upgrade or a support request.

:::note Scope

The values below come from the installer updated on 30 November 2026. A deployment can override an image, tag, or digest.

:::

## Components and roles

| Component | Role |
|---|---|
| Hanas Console | Web interface and reverse proxy to platform APIs. |
| User API | Manages users, groups, and roles and synchronizes them with Federated Query. The Hanas Console chart installs it by default. |
| Federated Query | Executes SQL, manages views and Reflections, and provides a REST API and SQL client endpoints. |
| Keycloak | Manages identities, single sign-on, and OIDC token issuance. |
| ZooKeeper | Coordinates Federated Query nodes. |
| Initialization Jobs | Seed the Keycloak realm and configure Federated Query. Separate Jobs issue a Superset PAT or configure APISIX routes when required. |

:::note Requirements

The installer uses the `modules` list to select modules and their corresponding entries in Hanas Console. The `existing` configuration can reuse supported services. See the [Configuration reference](../operate/configuration.md).

:::

| Module | Components installed |
|---|---|
| `governance` | Hanas Catalog, including the API and metadata ingestion runner. |
| `ontology` | Ontology API and graph worker. |
| `agent` | Kapas, including agents and tools. |
| `analytics` | Apache Superset. When the installer deploys Superset, the PAT Job requires a Federated Query deployment managed by the same installer. |
| `dbt` | dbt runner for dbt projects, runs, and schedules. |
| `pipeline` | dbt runner for the in-project Pipeline engine. |
| `compute` | Compute in the dbt runner pod, a separate Spark Operator release, and the Apache Spark image used for runs. |
| `ingestion` | The Ingestion service loads data into the lakehouse. It packages OLake and dlt in the same image. |

The installer’s Lite configuration includes `governance`, `ontology`, `agent`, `analytics`, and `dbt`. Compute, Ingestion, and standalone Pipelines are outside this configuration.

:::caution Current limitation

In-project Pipelines require the `dbt` or `compute` module. Standalone Pipelines require a separate deployment of the orchestration service and Temporal, plus Hanas Console configuration for that service.

:::

:::note Requirements

MinIO, the Iceberg catalog, and APISIX route configuration have separate infrastructure switches. The route release registers routes on an existing APISIX instance.

:::

## Pinned images and tags

This excerpt shows the `repository` and `tag` fields from `environments/images.yaml`. An `@sha256:…` suffix pins the image by digest even if the registry tag changes.

```yaml
images:
  consoleUi:
    repository: katalysthub/federated-query-ui
    tag: "20261130-bb31ab8e@sha256:6e0959a7c00462fc70f1a6975fea97d0894b68f6e6149c59e076f44a1b5927ce"
  consoleUserApi:
    repository: katalysthub/federated-query-user-api
    tag: "20261130-bb31ab8e@sha256:3d0de350ffa54719f4655aa8eb146e2ab9ba725c372e557a8cfe41ed69885a5b"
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
    tag: "20261126-d9fe93ac@sha256:50ba0902600c9695658b560e8001fb1acc07715183f4bbb40e87526a9c595930"
  ontologyGraphWorker:
    repository: katalysthub/ontology-graph-worker
    tag: "20261126-d9fe93ac@sha256:104aea6fbeba73268399607333661c9e2a538139f59b11878a07703de48487d6"
  superset:
    repository: tranphat2911/superset-kt
    tag: "6.1.0-authlib"
  kapas:
    repository: katalysthub/qwenpaw-kapas
    tag: "20261127-40d3e018@sha256:e5e87185154e5f758020cdc83c7714d150f8e343b2e720dc1b2a0d8bdf25c678"
  dbtRunner:
    repository: katalysthub/dbt-studio-runner
    tag: "20261130-bb31ab8e@sha256:ade822f5a750fe22ba9ed19057e1f7e2e693b02b248cba62e82c871608117899"
  hanasCompute:
    repository: katalysthub/hanas-compute
    tag: "20261130-bb31ab8e@sha256:21edddccf77e683a1d42b8e9699e28befad7cd649f64db5862639ad4f780642c"
  computeSpark:
    repository: katalysthub/spark-compute
    tag: "20261113-017c348c@sha256:44b1e207cdc66d050fb622b1b7219cda11831e08470c7a9254210af146e27bae"
  hanasCatalog:
    repository: katalysthub/hanas-catalog
    tag: "20261130-bb31ab8e@sha256:282efd51285c1c77546421b17af2ac7bbb274e11877ba5616465ed7d568850c4"
  ingestionService:
    repository: katalysthub/ingestion-service
    tag: "20261130-bb31ab8e@sha256:7774a8d999550b72f7a1a80fd8877df368be0526861b6098cc478bef4dd86bb3"
  polaris:
    repository: apache/polaris
    tag: "1.6.0"
  polarisAdminTool:
    repository: apache/polaris-admin-tool
    tag: "1.6.0"
```

Custom image declarations can include `source.revision` to record the commit used for the build. Use this field to identify the source revision for an image.

:::note Requirements

The Iceberg catalog administration UI requires a separate image. This example shows the keys for exposing the UI through an existing APISIX instance. Replace the placeholders and supply the APISIX settings described in [API gateway and domain names](../operate/gateway.md).

```yaml
features:
  polaris: true
  apisixRoutes: true
polaris:
  console: true
hosts:
  polaris: <catalog-admin-host>
images:
  polarisConsole:
    repository: <image-repository>
    tag: <tag-or-tag-with-digest>
```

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
