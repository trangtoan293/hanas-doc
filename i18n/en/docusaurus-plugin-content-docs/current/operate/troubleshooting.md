---
title: Troubleshooting
sidebar_label: Troubleshooting
sidebar_position: 12
description: Known issues while installing and operating Hanas Data Platform, organized by symptom, cause, and fix.
---

This page collects issues recorded while building and deploying the installer. Each entry has a symptom, cause, and fix. Some are already fixed in the sample configuration; check your actual configuration before concluding.

## General diagnosis

Administrators can open **Settings** › **System** › **Support** › **Platform diagnostics**. Check dependencies, missing settings and recent errors for enabled services including Ingestion, the orchestrator, dbt runner, Compute and Hanas Catalog. Separate user SQL errors from service failures. Select **Copy report** and review for sensitive data before sharing.

```bash
kubectl -n <NAMESPACE> get pods,jobs
kubectl -n <NAMESPACE> describe pod <POD>
kubectl -n <NAMESPACE> logs <POD> --previous
helm history <RELEASE> -n <NAMESPACE>
```

Read Events before blaming an image. If a release failed during the last apply, open the diagnostics bundle the hook generated and read `SUMMARY.md` first. Never include Secret contents in an error report.

## Platform health and Table Maintenance

| Symptom | What to check |
|---|---|
| **Platform health** is missing or returns `403` | Check the Federated Query session and [monitoring roles](health-checks.md). If monitoring is unconfigured, check User API’s `PROMETHEUS_URL` and connectivity to Prometheus. |
| No alerts during a failure | Verify loaded rules, scrape targets, `pending` conditions, viewer scope and active silences. |
| Disk filling up | As an administrator, compare volumes, images and build cache with estimated reclaimable space. Check PVCs and retention separately. |
| Stale ingestion data | Compare the watermark with the last two scheduled occurrences and look for failed or queued runs in the flow history. |
| **Table maintenance** returns `503` | Check Console’s `MODULES` and `MAINTENANCE_URL`. Test `GET /health` directly on the separately deployed service. |
| A new table is missing or read-only | Select its namespace to read it directly. Open the table to inspect metadata errors and check Federated Query `ALTER` on that table. |

See [Table Maintenance](../query/table-maintenance.md) for history and logs. Check **Home** or the **Notifications** bell for failed runs within your scope. See [Sharing and notifications](../govern/sharing.md).

## Installation and rendering

| Symptom | Cause | Fix |
|---|---|---|
| Helmfile stops with code `A2` | A secret is still `CHANGE-ME` or empty. | Fill in the real value in the deployment secret file, or disable the part that is on. |
| Helmfile stops with code `A13` | An internal URL lacks `.svc`, or a public URL is cluster DNS. | Leave `urls.*` empty and let the installer derive values, or fix the URL layer. |
| Helmfile stops with code `A16`/`A17`/`A18` | Hanas Catalog, Ingestion, or Compute is on but an image has no tag. | Add the tag in `environments/images.yaml` or drop the module. |
| Helmfile stops with code `A19` | `apisixRoutes` is on without `apisix.adminUrl`. | Set `apisix.adminUrl` or disable the feature. |
| `unknown module` in Console logs | A typo in the `modules` list. | Fix the list; helmfile already rejects unknown ids at render, so this usually comes from hand-set configuration. |
| `template` reports missing `computeSpark`/`hanasCompute` | `compute` is on without an image. | Add the Spark and Compute images to `images.yaml`. |
| Pod `Pending` with `Insufficient cpu` | The cluster lacks request capacity. | Lower requests through `federatedQuerySizing`/`valueOverrides`, or add nodes. |
| Helm times out on the Keycloak release | It cannot schedule, usually on a tight cluster. | Apply other releases first to release requests, then re-apply Keycloak and seed. |

## Federated Query and Console

| Symptom | Cause | Fix |
|---|---|---|
| ZooKeeper `OOMKilled`, Federated Query restarts with it | The old heap exceeded the container memory limit. | The current configuration lowers the heap and raises the limit. Check actual values and node memory pressure. |
| Federated Query restarts before finishing startup | The liveness probe's initial delay is too short. | The current configuration uses `180s` delay and a `1800s` release timeout. Check probe Events. |
| `Failed to load private key` after a restart on an old PVC | Recursive permission changes from fsGroup break the security folder. | The master coordinator sets `fsGroupChangePolicy: OnRootMismatch`. For an already broken PVC, snapshot it and fix ownership with Federated Query team. |
| Random `400 Invalid state` on SSO | The OAuth request went to a different coordinator than the one that issued state. | Console and the bootstrap Job must use headless DNS pinned to the master coordinator. Do not switch to a round-robin Service. |
| Console returns `502` after a Federated Query restart | nginx kept the old pod IP. | The current Console image re-resolves DNS per request, so this usually means a missing Service or pod DNS. Check the FQDN and Console nginx logs. |
| One API prefix returns `503` with `module_not_deployed` | The module is not in the deployment package. | That is correct behaviour. Add the id to `modules` if you need it. |
| An API prefix returns `503` with `<service>_not_configured` | The module exists but its backend URL is unset. | Check the matching Console variable (`CATALOG_API_URL`, `DBT_RUNNER_URL`, `COMPUTE_SERVICE_URL`, `INGEST_URL`, `KAPAS_URL`). |
| Hanas Catalog or Ingestion APIs return `502` | The module is on but the backend pod is not Ready. | Check the pod and service logs; Console keeps running. |
| Many queries hang although the cluster has capacity | The coordinator planning pool is smaller than demand; by default it equals CPU count minus 1. | Set `federatedQuerySizing.commandPoolSize` above the CPU count and apply. |

## Sign-in and SSO

| Symptom | Cause | Fix |
|---|---|---|
| Sign-in hangs, or the browser tries an internal Service address | Public and internal URLs are mixed, or the port or redirect is wrong. | Compare `hosts`, `urls.*`, the realm issuer, and forwarded headers. See [Authentication and SSO](identity.md). |
| A pod cannot resolve public Keycloak | Wrong DNS, hostAliases, or `gatewayIP`. | Check `gatewayIP`, that hostnames in hostAliases have no port, and pod-to-gateway connectivity. User machine DNS is separate. |
| Kapas reports `sign-in link expired`, logs show `cookie_present=False` | Secure cookies set on an HTTP connection. | In HTTP environments keep mode `development` and cookie secure `false`. For production, add TLS and change all three settings together. |
| Kapas SSO does not sign in | Wrong client ID case. | Keep the client ID exactly as seeded (case-sensitive) and the matching secret. |
| Ontology tools or chat return `401` | Missing audience, missing tenant fallback, or the client is not allowed to exchange tokens. | Check audiences, tenant mapping, and the `ontology` client's exchange rights to the required audiences. |
| Ontology users get `403` despite the `admin` role | The application relies on `ontology-*` roles. | Assign the `ontology-*` realm role or the same-name client role on `ontology-web`. |
| Superset shows a login form inside the iframe | Console and Keycloak are on different sites, so cookies are blocked. | Put Keycloak on the same site, or enable `edge.proxyKeycloak` for an external Keycloak. |
| Superset token exchange to Federated Query returns `401` | The actor PAT comes from the SSO user, or the PAT is invalid. | Use the local admin PAT created by the bootstrap Job; check the target Secret. Never print PATs to a terminal. |
| dbt reports no access to Federated Query | The realm runs HTTP, so dbt uses per-user PATs, and the user has never opened dbt, Pipeline, or Compute. | Open one of those pages after signing in so Console sends the PAT, or move the realm to HTTPS and use token exchange. |
| Errors after switching `scheme` to `https` | Production checks require HTTPS and exchange while internal URLs are still HTTP. | Review every internal URL, auth mode, and production setting, not just `scheme`. |

## Kapas

| Symptom | Cause | Fix |
|---|---|---|
| Does not start, runtime path is not writable | PVC ownership with UID 10001. | Enable `volumePermissions` in values; check the mount and owner. |
| Database or Redis DNS errors, or Alembic interpolation errors | Passwords contain characters that break connection URLs. | Use only `A-Za-z0-9._~-` and keep server and application values in sync. |
| `502` after enabling NetworkPolicy | The default policy selects a different ingress namespace than the real gateway. | Set the correct gateway namespace and labels. Do not disable all policies as a substitute for design. |
| Every question reports "No active model configured" | No active model. | Declare `kapas.defaultModel` or pick a model in **Models**. See [Configure AI models](ai-models.md). |
| Agents call the vendor's systems | Integration URLs still use code defaults. | Set `FEDERATED_QUERY_URL`, `ONTOLOGY_API_URL`, `DBT_RUNNER_URL`, and `SUPERSET_URL` to in-cluster Services. |

## Superset

| Symptom | Cause | Fix |
|---|---|---|
| `SQLAlchemyError`, cannot connect to the database | The server and application PostgreSQL passwords differ. | Both come from `superset.password`; check the old Secret and the initialized database. |
| Init deadlocks, the pod waits for a Secret | Migration and web hold the same lock, or waiting for Ready prevents the hook. | Keep `wait: false`; check the `superset-migrated` Secret and init logs. `CreateContainerConfigError` while waiting for the gate is not necessarily a wrong password. |
| The gate appears under the wrong name | The release was renamed or fullname overridden. | The release name must contain `superset`; do not set `nameOverride` or `fullnameOverride`. |
| PostgreSQL crash-loops on an old PVC | A PostgreSQL 14 binary met data from another major version. | Stop the upgrade; convert or restore data for the matching major version. Helm rollback does not downgrade data. |
| Alerts and reports do not run on schedule | Celery beat is missing. | The current configuration enables beat; check beat readiness and scheduler logs. |

## Ontology, dbt, and Compute

| Symptom | Cause | Fix |
|---|---|---|
| Ontology upgrade reports `MigrationIntegrityError` | Old migration history does not match the squashed schema. | Back up, then agree with the application team on ledger and data handling. Never edit checksums. |
| Ontology restarts when the database fails | The same readiness endpoint serves liveness and readiness. | Recognise this during diagnosis; restore the database first. |
| New dbt version will not start, tables or columns missing | The old database lacks new migrations. | The `db-upgrade` init container handles bundled PostgreSQL. For external databases, run the full schema upgrade. |
| dbt Git SSH cannot write files | The known_hosts directory is not writable. | Set `GIT_SSH_DIR=/data/storage/git-ssh`, `fsGroup` 10001, and check the PVC. |
| Spark runs stay queued | `compute` quota exhausted or no node available. | Check `compute.run.waiting` events and `wait_ms`; raise quota or stop idle sessions. |
| Spark run fails with `cannot patch resource pods` | The driver ClusterRole lacks the `patch` verb. | Use a chart version that includes it; check ClusterRole `hanas-compute-driver`. |
| Compute reports resources that do not belong to Helm | The namespace or quota was created by hand. | Verify ownership and adopt with care. Do not delete a namespace that holds data. |
| Changing the Compute quota in values has no effect | Helm reads back the existing ResourceQuota and LimitRange from the cluster. | Edit **Settings** > **System** > **Compute**, or update the `compute` object with kubectl. |
| Pipeline Spark steps fail with Compute enabled | The seeded `dbt` client is public and only holds roles, with no service account. | This is a known limitation; Spark steps need a confidential client with the `pipeline-engine` role. |
| `ml` run kind does not run | The installer sets no `COMPUTE_ML_IMAGE`, and the Role has no Job/PVC rights. | Do not use ML runs in this build; the ML sweep is skipped with a debug log. |

## Iceberg catalog

| Symptom | Cause | Fix |
|---|---|---|
| Federated Query reports an unsupported Iceberg catalog | Catalog support is disabled. | Check that the bootstrap Job ran again after enabling the Iceberg catalog. |
| Iceberg table creation reports a missing folder | The namespace is missing. | Choose an existing namespace in the lakehouse or create it first in the catalog administration UI. |
| The catalog admin UI reports the user does not exist | The user has no principal with the same sign-in name. | Create a principal in the admin UI and grant a principal role, or use the admin account the Job created. |
| The catalog administration UI does not open | The UI is disabled or its image is missing. | Check the Iceberg catalog UI switch, host, image and gateway route. |

## MinIO, backups, and other components

| Symptom | Cause | Fix |
|---|---|---|
| MinIO Console `ImagePullBackOff` | The old MinIO Console image is no longer in the registry. | Keep the MinIO Console disabled; the object API on port 9000 still works. |
| The dbt backup CronJob creates no file | The backup PVC is full or the pod cannot schedule. | Check `kubectl get jobs` in the dbt namespace and backup PVC usage. |
| The dump is on a PVC but lost with the cluster | The dump was never copied out. | Configure a Longhorn backup target or Velero; see [Backup and recovery](backup-recovery.md). |
| Old volumes keep holding space after removing a module | The StorageClass is `Retain` and Longhorn keeps `Released` volumes. | Delete the PVC, PV, and matching Longhorn volume once you confirm the data is not needed. |

## Getting support

Collect image versions, `helmfile diff` output, Events, relevant logs (with Secrets removed), and the diagnostics bundle, then contact your support channel. See [Health checks and monitoring](health-checks.md) for the signals to have ready.

## Next

- [Health checks and monitoring](health-checks.md).
- [Authentication and SSO with Keycloak](identity.md).
- [Upgrade and rollback](upgrade.md).
