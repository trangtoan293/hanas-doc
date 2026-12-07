---
title: Health checks and monitoring
sidebar_label: Health checks
sidebar_position: 11
description: Use the smoke test, read log events, collect metrics, and watch operational signals for Hanas Data Platform.
---

Use this page to verify Hanas Data Platform after an installation or upgrade, then monitor it during operation.

## Smoke test

Run from the installer root, because the script reads configuration with relative paths:

```bash
python3 tests/smoke.py
SKIP_PUBLIC=1 python3 tests/smoke.py
```

The script reads `environments/local.yaml` and `environments/secrets.yaml` and calls `helmfile list` in the default environment. For a named `deployment` profile, existing services, or a different module set, check each layer manually and run the corresponding functional checks.

Supported environment variables: `HELMFILE` (command path), `CURL_IMAGE` (temporary curl pod image), and `SKIP_PUBLIC=1` (skip layer 3 before gateway routes exist). The script exits `0` when everything passes and `1` on failure.

The script needs permission to create, delete, and attach temporary pods in the namespaces, plus the ability to pull the curl image. It handles manifests and Secrets in memory; restrict access to the run logs.

| Layer | Checks | Limits |
|---|---|---|
| 0. Releases and workloads | Release deployed; Deployments and StatefulSets fully Ready; Jobs complete. | A cleaned-up Job counts as done, indistinguishable from one deleted after failure. |
| 1. Internal URLs | Calls each Service URL in the manifest from the calling namespace. Passes on any HTTP response. | `401`, `403`, `404`, `500` still count as responses. Does not check PostgreSQL or Redis TCP. |
| 2. Authentication and data | Public issuer matches; client secrets match Keycloak; Federated Query returns `OK`; pods reach public Keycloak through the gateway; the objects exist in the configured MinIO path; the Superset PAT Secret has data. | Does not prove token exchange works; the PAT is only checked for presence. |
| 2b. Compute, when enabled | SparkApplication CRD exists; every `compute-runner` Role permission works; the ServiceAccount is not cluster-admin; the Compute container reaches the API server; the runner container cannot read the token. | Needs `kubectl auth can-i --as`, so run it from a machine with that right. |
| 3. Public | Checks public hosts, issuer, and Ontology readiness. | The script still checks Ontology and can check the catalog hostname when disabled. Compare the deployment configuration if this layer fails. |

## Additional functional checks

These cases cover what the smoke test does not. Add them to acceptance.

1. Sign in and out of Hanas Console, Superset, and Kapas as a regular user and an administrator; check callback, cookies, issuer, and session identity.
2. Run queries through Console, dbt, and Superset as a restricted user; confirm no extra privileges leak through a proxy or local admin.
3. Call Ontology, chat with Kapas, and check tool callbacks in both directions; verify `ontology-*` roles and token exchange.
4. Create and run a dbt project; check storage, workspace, Git SSH permissions, and concurrency.
5. With `governance`: run a metadata source, check lineage, and verify per-role visibility.
6. With `ingestion`: run a flow into a test target, then check status, logs, and checkpoints.
7. With `compute`: create a test Spark run, check driver, executors, quota, and admission policy; stop it and confirm logs remain readable.
8. With `polaris`: create an Iceberg table in SQL Studio, check snapshots and time travel, and confirm the catalog admin UI sign-in works.
9. Restore a backup into a separate environment and repeat the cases above. A dump file is not proof the backup works.

The dbt probe is mostly TCP, so Ready does not prove business dependencies work.

## Log events

The dbt runner, Compute, and Ingestion write JSON logs with an `event` field shaped as `domain.object.action`, plus `request_id`, `run_id`, and `user` on every line.

| Event group | Examples | Meaning |
|---|---|---|
| dbt run lifecycle | `dbt.run.started`, `dbt.run.finished`, `dbt.run.failed` | Find when a run started and how it ended. |
| Pipeline lifecycle | `pipeline.run.queued`, `pipeline.run.finished` | Ties `request_id` to the flow `run_id`. |
| Compute run lifecycle | `compute.run.queued`, `compute.run.dispatched`, `compute.run.started` | `wait_ms` appears on dispatch and driver start. |
| Compute queue | `compute.run.queue_timeout`, `compute.run.executors_short` | Runs waited too long or lacked executors. |
| Ingestion lifecycle | `ingest.run.started`, `ingest.run.succeeded`, `ingest.run.failed`, `ingest.run.lost` | `ingest.run.lost` comes from the reaper detecting a missing heartbeat. |
| Authentication | `auth.session.expired`, `auth.permission.denied` | 401 and 403 at the service layer. |
| Upstream calls | `upstream.call.failed` | `status=-1` means a network error or timeout. |
| Sandbox | `runner.sandbox` | Reports whether project code runs under a separate UID. |

Example queries in a central log system:

```logql
{service="dbt-runner"} | json | run_id="<RUN_ID>"
{service="hanas-compute"} | json | event=~"compute.run.(failed|gave_up)"
{service="ingestion-service"} | json | event=~"ingest.run.(failed|lost|crashed)"
```

## Metrics

The dbt runner, Compute, and Ingestion expose `/actuator/prometheus`. The Iceberg catalog has a separate management port for health checks, not a Prometheus endpoint. The chart creates no ServiceMonitor, so configure scraping with your monitoring stack.

Useful metrics:

| Metric | Source | Use |
|---|---|---|
| `compute_runs_active` | Compute | Active runs and sessions against the concurrency limit. |
| `compute_runs_finished_total{status,trigger}` | Compute | Failure rate by trigger, separating watched and unattended runs. |
| `compute_stream_jobs_running` | Compute | Running streaming jobs. |
| `ingest_consecutive_failures` | Ingestion | Consecutive failures per ingestion. |
| `ingest_watermark_lag_seconds{lane}` | Ingestion | Watermark lag against the source. |
| `ingest_runs_active{status}` | Ingestion | Queued or running runs. |

Sample alert rules for Compute and Ingestion are in the product's technical documentation. They are a starting point; tune thresholds to your SLA.

:::note Condition

Federated Query and Spark Operator metrics are disabled in values. Enable Federated Query chart's `metrics.enabled` and Spark Operator's `prometheus.metrics.enable` if you want to collect them.

:::

## Daily monitoring

| Signal | Command or source |
|---|---|
| Pod readiness, restarts, `OOMKilled` | `kubectl get pods -A`, `kubectl describe pod` |
| PVC usage | StorageClass metrics or `kubectl get pvc -A` |
| PostgreSQL connections and locks | Database monitoring tools |
| Failed runs and durations | Console history screens, or logs filtered by `event` |
| Object storage errors | Federated Query, MinIO, and catalog logs |
| PAT expiry | Track expiry for Superset and service PATs |
| Authentication and exchange errors | Keycloak and application logs |
| Latest dump | dbt runner backup PVC, CronJob in the dbt namespace |

When sharing logs for support, never include Secret contents.

## Collecting diagnostics

Use the bundled script instead of gathering logs by hand:

```bash
HANAS_DEPLOYMENT=acme tools/collect-diagnostics.sh
```

It produces a `.tar.gz` with tool versions, node state, release history, resources and events per namespace, and `describe` plus logs for every pod. `SUMMARY.md` at the root lists the top failures first. Secrets are redacted: values from the secret file and `user:pass@` in URLs become `***`; Kubernetes Secret values are never collected.

A release that fails during `helmfile sync` runs the script once automatically. Set `DIAGNOSTICS_ON_FAILURE=false` to disable it.

:::caution Current limitations

The installer has no centralized monitoring, dashboards, or alerting. Deploy your own monitoring stack and define alert thresholds.

:::

## Next

- [Troubleshooting](troubleshooting.md).
- [Backup and recovery](backup-recovery.md).
- [Install with helmfile](install.md).
