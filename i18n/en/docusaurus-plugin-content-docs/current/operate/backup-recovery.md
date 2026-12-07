---
title: Backup and recovery
sidebar_label: Backup and recovery
sidebar_position: 10
description: Data and keys to back up, dependency-ordered recovery, and a runbook framework to verify in each customer environment.
---

This page lists what to back up to recover Hanas Data Platform and the order to restore components in. You use it to build your own runbook.

:::caution Current limitations

The installer provides component-specific database backups as described below. Test recovery in an isolated environment before using the procedure in production.

:::

## Mechanisms included in the installer

| Mechanism | Scope | Default state |
|---|---|---|
| `pg_dumpall` CronJob for the PostgreSQL instance bundled with dbt runner | PostgreSQL databases and roles in the instance shared by dbt and Compute | Schedule `30 2 * * *`, 14-day cleanup threshold, `4Gi` PVC. |
| Kapas `pg_dump` CronJob | The Kapas database | Off in the sample configuration. |
| StorageClass snapshots | PVCs of every component | Depends on infrastructure; Longhorn replicas are not an independent backup. |

The dbt CronJob runs nightly in the CronJob controller's time zone when no time zone is set. The script writes a temporary file and renames it after a successful dump. It removes files past the threshold only after a successful run. Copy dumps to independent storage for recovery from cluster loss.

## What to back up

| Item | Scope | Recovery condition |
|---|---|---|
| Hanas Catalog encryption key | Stored separately in a secret manager, recorded with the database point | Losing or changing the key makes encrypted source credentials unreadable. |
| Hanas Catalog PostgreSQL | Metadata, sources, encrypted credentials, lineage, schedules, migration history | Restore with a compatible application version and the right key. |
| Ingestion | Encryption key, PostgreSQL, and the state PVC | Keep the old key; checkpoints must match target data to avoid duplicates or gaps. |
| dbt and Compute | Encryption key, PostgreSQL, and PVCs (storage, workspace, Git SSH) | Restoring only the database and leaving an empty workspace breaks file-dependent runs. |
| Keycloak | PostgreSQL: realm, clients, roles, users, groups, translations | Client secrets must match. The seed Job recreates only part of the configuration. |
| Superset | PostgreSQL and secret keys | Matching PostgreSQL major version and app schema; the PAT Job reissues the token. |
| Ontology | PostgreSQL with pgvector | Needs the extension and correct embedding dimensions; changing the embedding model requires re-embedding. |
| Kapas | PostgreSQL and PVCs (data, secrets, backups) | Keep agent configuration and credentials; review template migration effects before starting. |
| Iceberg catalog | PostgreSQL, principal credentials, and token signing key | The database stores pointers to metadata files. Restore it to a point consistent with object storage. |
| Federated Query | Metadata PVC, security, keystore, and needed ZooKeeper state | Object storage is not the whole Federated Query backup. |
| Object storage (MinIO or S3) | Objects in the used bucket and path, plus IAM and policy | Do not change endpoint or bucket and expect metadata to find data again. |
| Release configuration | Deployment file, `images.yaml` (digests, revisions), APISIX routes, TLS, secrets | Reproduce the environment. Never store plaintext secrets in Git. |

Record the recovery points and versions of the databases, object storage, PVCs, and secrets so you can select a consistent set during recovery.

For the Iceberg catalog, back up the catalog database and object storage together. The database holds pointers to metadata files; object storage holds table data and metadata. Restoring mismatched points can leave tables pointing at missing files.

## Restore order by dependency

```mermaid
flowchart LR
  S["Secrets and encryption keys"] --> M["Object storage"]
  S --> K["Keycloak and PostgreSQL"]
  M --> L["Iceberg catalog if enabled"]
  M --> Q["Federated Query, PVCs, and ZooKeeper"]
  K --> Q
  L --> B["Verify the Iceberg source"]
  Q --> B
  B --> A["Superset, Ontology, dbt"]
  A --> H["Hanas Catalog, Ingestion"]
  A --> P["Kapas"]
  H --> V["Verify and enable schedules"]
  P --> V
```

1. Restore the secret store and encryption keys, matching the database version.
2. Restore object storage with the right bucket, path, and permissions.
3. Restore Keycloak (database, realm), then confirm client secrets match.
4. If enabled, restore the Iceberg catalog PostgreSQL database and confirm its metadata files are available in object storage.
5. Restore Federated Query PVCs and coordination state, then verify the Iceberg source if used.
6. Restore applications with their own databases (Superset, Ontology, dbt) plus their PVCs.
7. Restore Hanas Catalog, Ingestion, and Kapas when enabled.
8. Verify routes, permissions, and main flows before enabling schedules and workers.

The order follows the dependencies described in [Deployment architecture](deployment-architecture.md); it has not been rehearsed in practice.

## Suggested runbook framework

1. Choose a consistent backup scope. Pause writers, schedules, and Ingestion when needed, and record the database, object, and PVC point.
2. PostgreSQL: use logical or physical backup plus PITR as chosen, keeping roles and extensions. Pick tooling compatible with the server major version.
3. Object storage: use replication, versioning, or a verified out-of-cluster backup.
4. PVCs: use the chosen storage solution. Longhorn replicas are not an independent backup.
5. Store encryption keys and credentials per version in a secret store with its own backup.
6. Restore into a separate environment with compatible applications. Do not start workers or schedules until database, keys, object storage, routes, and permissions are consistent.
7. Run the smoke test and business cases, including credential decryption and data reads and writes. Confirm no scheduled run duplicated; record measured RPO and RTO.

For production you also need owners, storage locations, retention, drill schedules, and approved RPO/RTO targets.

## Restoring the dbt database from a dump

The dump is a SQL script for the entire PostgreSQL instance. The `--clean --if-exists` options can drop objects and roles that exist on the target.

1. Retrieve a complete `.pgdump` file from the backup PVC or an external backup store. Match it to the workspace, storage, and secrets snapshots.
2. Prepare an isolated PostgreSQL target with a compatible major version and the required extensions. Keep applications that write data stopped.
3. Load the file with `psql` using an account that can create databases and roles. Review the restore log and address any errors, including conflicts with existing administrator roles.
4. Start versions of dbt runner and Compute compatible with the restored schema. Check migration logs before allowing writes.
5. Verify projects, credentials, run history, and workspace access. Re-enable schedules after confirming the recovered state is consistent.

## Next

- [Upgrade and rollback](upgrade.md).
- [Health checks and monitoring](health-checks.md).
- [Deployment architecture](deployment-architecture.md).
