---
title: Upgrade and rollback
sidebar_label: Upgrade
sidebar_position: 9
description: Change images through images.yaml, handle migrations per component, and return to a previous version.
---

Hanas Data Platform images are pinned centrally in `environments/images.yaml`, or per deployment with the `images:` block. This page describes version changes, migration notes per component, and rollback options.

## Upgrade procedure

1. Record the running versions (revision, digest), the module list, and enabled features. Take a backup per [Backup and recovery](backup-recovery.md).
2. Read the installer `CHANGELOG.md` and release pipeline warnings. If the new version has migrations, environment changes, port changes, or proxy changes, handle them before switching images.
3. Update `repository`, `tag` with digest, and `source.revision` in `environments/images.yaml`. The Ontology API and graph-worker images should come from the same compatible release.
4. Review the diff and apply.

```bash
HANAS_DEPLOYMENT=acme helmfile -e deployment diff
HANAS_DEPLOYMENT=acme helmfile -e deployment apply

# Or a single release, once dependent releases are ready
HANAS_DEPLOYMENT=acme helmfile -e deployment -l name=ontology diff
HANAS_DEPLOYMENT=acme helmfile -e deployment -l name=ontology apply
```

5. Run the smoke test and functional checks ([Health checks and monitoring](health-checks.md)); watch readiness, restart counts, and logs.

Since the November sync, Console generates its nginx proxies from the `MODULES` list and URL variables, so changing the Console image no longer means copying nginx templates or updating `templateForTag`. The `consoleUiProxies` and `ui.nginx.templateForTag` keys are gone.

Do not assume the `-l` selector pulls in every prerequisite. Changing the module list, namespaces, or release names is a data and lifecycle change, not just an image bump.

## Migrations per component

Most components run migrations when the pod starts. The table summarises the mechanism and what to check.

| Component | Mechanism | Upgrade note |
|---|---|---|
| Ontology | On install the migration Job is a regular resource running alongside PostgreSQL; on upgrade it is a `pre-upgrade` hook running before the rollout. The app runs in verify mode. | A `pre-upgrade` hook does not run on rollback. Older databases can hit `MigrationIntegrityError` when migration history was squashed; back up and agree on the handling with the application team, never edit checksums. |
| Ontology, destructive flag | `allowDestructiveMigrations` defaults to `false`. | The flag does not block every delete; read the release notes. |
| dbt and Compute | The `db-upgrade` init container adds schema before the app starts, then Flyway migrates on boot. | Only an external database or `dbUpgrade` disabled requires manual SQL. Automatic migration does not mean downgrade support. |
| Kapas | The entrypoint migrates before serving. | DDL or pgvector failures stop the app. Some migrations drop tables; rollback does not restore lost data. Back up the PVC and agent configuration first. |
| Superset | The init Job runs `superset db upgrade`; a Secret gate orders startup. | Keep `wait: false` at release level. The PostgreSQL major version on the PVC must match the binary. |
| Hanas Catalog | API and runner migrate on boot with an advisory lock. | The database role needs DDL rights; keep migration history and encryption keys. |
| Ingestion | Flyway migrates on pod start. | The database user needs schema rights; Flyway history and encryption keys are part of backup scope. The `owner_instead_of_team` migration drops old grant tables, so back up the database first. |
| Iceberg catalog | The chart runs the admin tool at bootstrap; the service manages its own schema. | Keep `polaris.tokenSecret` and `rootClientSecret`; changing the token secret invalidates old internal tokens. |
| Spark Operator | Helm installs CRDs only on first install. | On chart upgrades, update CRDs first with server-side apply. |

Example CRD update for Spark Operator, after assessing compatibility with existing SparkApplications:

```bash
kubectl apply --server-side -f charts/spark-operator/crds/
```

:::caution Current limitations

Superset uses PostgreSQL 14 in the current configuration. If an older PVC holds data from another major version, PostgreSQL cannot open the data directory. Helm rollback does not solve that; convert or restore against the matching major version.

:::

## Changing the module package

Adding or removing an id in `modules` installs or removes the matching releases. A safe sequence:

1. Run `helmfile diff` to see which releases appear or disappear.
2. For releases being removed, confirm PVC retention and that a backup exists.
3. Apply, then open Console and check menus and module API prefixes.

Removing a module does not delete PVC data when the StorageClass retains volumes, but the volume still consumes capacity. Longhorn also reserves space for `Released` volumes; repeated installs can exhaust storage and leave new volumes `faulted`.

## Rollback

There is no verified whole-platform rollback runbook. The guidance below is a framework to build on and test in a separate environment.

**Schema remains compatible.** Point images in `images.yaml` back to the recorded versions, review the diff, and apply. Or use a single release's Helm history:

```bash
helm history ontology -n ontology
helm rollback ontology <CONFIRMED_REVISION> -n ontology --wait
```

After a Helm rollback, update the source configuration. Otherwise the next `helmfile apply` upgrades the release again.

**A migration changed schema or removed data.** Helm rollback does not undo SQL or restore deleted objects. Restore the database, PVCs, and object storage to a consistent point, then deploy a compatible application version.

Keep encryption keys, source credentials, PATs, and the realm aligned with the restored database. Pause schedules and workers before restoring to avoid double writes.

Downgrade support for Keycloak, Superset, dbt, Hanas Catalog, Ingestion, the Iceberg catalog, and the query engine is not officially supported for every version pair; always back up before upgrading.

## Post-upgrade checks

| Item | How to check |
|---|---|
| Releases and workloads | `helmfile list`, `kubectl get pods,jobs` per namespace. |
| Migrations | Pod and `db-upgrade` Job logs, the Ontology migration Job. |
| Sign-in | SSO through Console, Superset, Kapas; check new roles if any. |
| Data | Sample queries on Iceberg tables, read and write through dbt. |
| Compute | Create a test run; verify ServiceAccount permissions with smoke test layer 2b. |
| Routes | Public hosts through the gateway, especially after proxy changes or new modules. |

## Next

- [Backup and recovery](backup-recovery.md).
- [Health checks and monitoring](health-checks.md).
- [Troubleshooting](troubleshooting.md).