---
title: System requirements and sizing
sidebar_label: System requirements
sidebar_position: 2
description: Kubernetes prerequisites, tooling, storage, and reference resources for sizing a Hanas Data Platform deployment.
---

Hanas Data Platform needs Kubernetes infrastructure, durable storage, and an application access path prepared before installation. This page provides reference resource values and guidance for planning capacity against your workload.

## Infrastructure prerequisites

| Item | Requirement |
|---|---|
| Kubernetes | Kapas and Compute admission policies require Kubernetes 1.30 or newer. |
| Helm and Helmfile | Helm 3.14 or newer, Helmfile 1.0 or newer; the installer is verified with Helmfile 1.8.2. |
| Tooling | `kubectl`, kubeconfig, `curl`; Python 3 and PyYAML for the smoke test. |
| Diff | The helm-diff plugin for `helmfile apply`; machines without it use `helmfile sync`. |
| Storage | A StorageClass that provisions PVCs dynamically; the sample uses Longhorn. |
| Gateway | APISIX reachable and accepting pod IPs on its Admin API, or the `expose` release instead. |
| DNS and TLS | Application domains reachable from browsers and from pods that call the public issuer. |
| Images | Nodes can pull the pinned images, with registry credentials if required. |
| Deploy permissions | Create namespaces, releases, PVCs, Jobs, and RBAC; Compute also needs cluster-scoped resources. |
| Internal registry | Offline installs only: a registry nodes can pull from, plus `crane` on the pushing machine. |

The installer does not deploy Longhorn or APISIX. Check the CPU architecture of the images before choosing nodes; do not assume every image supports every architecture.

## Resources in the sample configuration

The table combines chart defaults with installer values, one instance per row unless noted. CPU is in cores or millicores; RAM and PVCs use Kubernetes units.

An em dash in the CPU limit column means the installer declares no explicit CPU limit. A cluster LimitRange or ResourceQuota can still impose one.

| Component | CPU request / limit | RAM request / limit | Logical PVC |
|---|---|---|---|
| Federated Query master coordinator | `1 / 3` | `3Gi / 6Gi` | `8Gi` |
| Federated Query coordinator | `1 / 3` | `3Gi / 6Gi` | `8Gi` |
| Federated Query executor, default | `1 / 3` | `3Gi / 6Gi` | `8Gi` |
| ZooKeeper | `250m / 1` | `512Mi / 768Mi` | `4Gi` |
| Keycloak | `100m / —` | `512Mi / 1Gi` | None |
| Keycloak PostgreSQL | `50m / —` | `256Mi / 512Mi` | `4Gi` |
| Standalone MinIO | `250m / 375m` | `256Mi / 384Mi` | `10Gi` |
| Console UI | `100m / —` | `128Mi / 256Mi` | None |
| Console User API | `250m / —` | `512Mi / 1Gi` | None |
| Ontology API, 4 workers | `500m / —` | `512Mi / 2Gi` | None |
| Ontology graph-worker | `250m / —` | `512Mi / 1Gi` | None |
| Ontology PostgreSQL | `250m / —` | `512Mi / 2Gi` | `4Gi` |
| Ontology Redis | `50m / —` | `128Mi / 640Mi` | None |
| Superset web | `250m / —` | `1Gi / 2Gi` | None |
| Superset worker | `250m / —` | `1Gi / 2Gi` | None |
| Superset Celery beat | `50m / —` | `256Mi / 512Mi` | None |
| Superset PostgreSQL | `100m / —` | `256Mi / 512Mi` | `4Gi` |
| Superset Redis | `50m / —` | `64Mi / 256Mi` | None |
| Kapas web | `500m / 2` | `1Gi / 4Gi` | Data `4Gi`, secrets `1Gi`, backups `4Gi` |
| Kapas PostgreSQL | `250m / 1` | `512Mi / 2Gi` | `4Gi` |
| Kapas Redis | `100m / 500m` | `128Mi / 512Mi` | `2Gi` |
| dbt runner | `250m / 2` | `1Gi / 2Gi` | Storage `4Gi`, workspace `4Gi`, backup `4Gi` |
| Compute container | `100m / 1` | `768Mi / 2Gi` | Shares the dbt runner PVCs |
| dbt PostgreSQL | `100m / —` | `256Mi / 512Mi` | `2Gi` |
| dbt Redis | `50m / —` | `64Mi / 256Mi` | `2Gi` |
| Each seed, bootstrap, or PAT Job | `50m / —` | `64Mi / 256Mi` | None |

Federated Query roles use the chart's `xlarge` preset: request `1 CPU/3072Mi`, limit `3 CPU/6144Mi`. The preset also sets an ephemeral-storage request of `50Mi` and a limit of `2Gi`; do not omit scratch space when sizing nodes.

The Ontology migration Job declares no explicit requests or limits in the template. Init containers and other Jobs can add demand beyond the steady-state containers listed above.

### Optional components

:::note Condition

The rows below appear only when the matching module or feature is enabled. Spark drivers and executors are created per run, so there is no fixed sizing for every Compute job.

:::

| Component | CPU request / limit | RAM request / limit | Storage |
|---|---|---|---|
| Hanas Catalog API | `100m / —` | `256Mi / 1Gi` | No dedicated PVC |
| Hanas Catalog runner | `250m / —` | `512Mi / 4Gi` | `emptyDir` up to `10Gi` |
| Hanas Catalog PostgreSQL | `100m / —` | `256Mi / 1Gi` | PVC `4Gi` |
| Ingestion service | `500m / —` | `2Gi / 8Gi` | PVC `20Gi`, scratch dumps `4Gi` |
| Ingestion PostgreSQL | `100m / —` | `256Mi / 1Gi` | PVC `4Gi` |
| Iceberg catalog API | `100m / —` | `512Mi / 1Gi` | No dedicated PVC |
| Iceberg catalog PostgreSQL | `50m / —` | `128Mi / 512Mi` | PVC `2Gi` |
| Catalog admin UI | `10m / —` | `32Mi / 128Mi` | None |
| Spark Operator controller | `100m / 1` | `512Mi / 1Gi` | No dedicated PVC |
| Spark driver and executors | Per run | Per run | Per run configuration |

Compute creates a quota of `16 CPU`, `64Gi RAM`, and at most `40` pods. The LimitRange caps each container at `4 CPU/18Gi` with a default request of `100m/256Mi`; quota does not mean the resources are reserved.

When upgrading the release, the chart reads existing ResourceQuota and LimitRange specs. To change the limits, use **Settings** > **System** > **Compute** or update both resources in the Compute namespace.

## Maintenance and monitoring resources

:::note Conditions

The `maintenance` module uses [separately deployed services](install.md). These figures come from the sample Compose configuration. The deployment currently ships as Docker Compose, with no Kubernetes configuration yet.

:::

| Component | Reference configuration |
|---|---|
| `table-maintenance` API | Memory limit of `1g` |
| Maintenance scheduler | Maximum JVM heap of 2048 MB |
| Local optimizer | 4096 MB heap, `6g` container limit, 2 parallel tasks |
| PostgreSQL 16 | Persistent volume for scheduler state and change history |

Allow extra space for rewritten files while older snapshots still reference the originals. Track waiting runs, CPU and memory under **Settings** › **Optimizers** in Table Maintenance. Budget separately for Prometheus, Alertmanager and exporters when enabling [Platform health](health-checks.md).

## Using the numbers for sizing

Add requests using the actual replica counts for the selected releases. Allow for peak Job, init container, rollout, and Spark workload requirements and for cluster infrastructure.

Each pod still needs a node with enough allocatable capacity for its own request. Logical PVC size also differs from physical usage when storage replicates or snapshots.

Run `kubectl describe nodes` to compare allocated requests against capacity before applying. A CPU-tight cluster leaves new pods `Pending` and Helm times out even with correct configuration.

:::caution Current limitations

These values support installer checks; they are not a minimum production configuration or a capacity guarantee. There is no capacity benchmark, HA matrix, or confirmed minimum node count for every environment.

:::

## Recommendations by scale

The table is planning guidance and should be adjusted with measurements. Do not convert user counts into CPU/RAM without query and concurrency information.

| Usage scale | Recommendation |
|---|---|
| Functional testing | Start from the sample values, leave room for Jobs, and run acceptance cases sequentially. |
| Shared team | Measure queries, dbt concurrency, and metadata growth; tune requests, limits, and PVCs per component. |
| Many concurrent workloads | Budget separately for query executors, Ingestion, and Spark; watch queues, quota, and datastore pressure. |
| Environments needing recovery | Design storage, topology, out-of-cluster backup, and restore drills against agreed objectives. |

The sample MinIO has only `10Gi` and runs standalone. For real data, add retention, object growth, scratch data, and backup policy.

Kapas and dbt use RWO PVCs; raising replicas requires evaluating shared state and volume access. With an external PostgreSQL, confirm extensions, migration rights, TLS, and recoverability before switching.

## Kubernetes version limits

| Component | Requirement | Effect if missing |
|---|---|---|
| Kapas | Kubernetes 1.30 or newer | The chart metadata declares the version constraint. |
| Compute with admission policies | Kubernetes 1.30 or newer | The chart requires the ValidatingAdmissionPolicy API. See `compute.admissionPolicies`. |
| Spark Operator | CRD `sparkapplications.sparkoperator.k8s.io` | Compute cannot create runs. |
| Catalog admin UI | No special requirement | It is just an nginx pod serving a SPA. |

## Next

- [Install with helmfile](install.md).
- [Configuration reference](configuration.md).
- [Backup and recovery](backup-recovery.md).
