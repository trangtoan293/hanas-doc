---
title: Health checks and monitoring
sidebar_label: Health checks
sidebar_position: 11
description: Monitor services and alerts in Platform health, verify deployments and diagnose failures on Hanas Data Platform.
---

Use this page to verify Hanas Data Platform after an installation or upgrade, then monitor it during operation.

## Monitor services in Platform health

:::note Conditions

Open **Operations** › **Platform health** in Hanas Console. Access requires Federated Query `ADMIN` or one of the data engineering roles `dbt-editor`, `dbt-admin`, `compute-user` or `compute-admin` on the dbt client or realm.

The Console and User API images pinned in the installer include this page. Deploy Prometheus separately, set `PROMETHEUS_URL` on User API and load the alert rule groups. Configure Alertmanager to enable silences.

:::

:::caution Current limitations

The Helm installer does not include Prometheus or set `PROMETHEUS_URL`, so the page reports monitoring as off until you deploy monitoring separately. The current monitoring bundle reads container metrics through Docker on a single host and does not support Kubernetes: the **Services** list, restart counts, per-container alerts and Docker disk analysis do not reflect pods.

:::

1. In **Summary**, select 1 hour, 6 hours, 24 hours or 7 days. Check when data starts and when the page last refreshed. Use **Pause** to hold the view during an investigation, then **Resume**.
2. Check failed runs over the last 24 hours. Console reads outcomes from each module’s API with your session. Where permitted, select **Mine only** or **Everyone** to change the scope for dbt and Pipelines. A `≥` indicates that the list reached its loading limit. Totals may be incomplete if a module fails to respond.
3. Open **Services** and sort by CPU, memory or restarts. Read the sparklines on each row, then select a service to compare current usage, peaks and limits. CPU and memory charts preserve the peak within each sampling interval.
4. Compare the Federated Query and Keycloak HTTP probes with the time of failure. Probes measure availability and latency. If the probes succeed but queries fail, check **Jobs**, executors and Reflections within your access rights.

Data engineers see only Hanas containers. Federated Query administrators also see other containers on the host, object-specific alerts and Docker disk usage. When a disk fills up, open **What fills the disk (Docker)** and compare images, containers, volumes and build cache. Reclaimable space is an estimate. Identify volumes holding persistent data before cleanup.

### Interpret and silence alerts

Under **Alerts**, distinguish a `pending` condition still within its waiting period from a firing alert. Read the summary and response guidance in Vietnamese or English according to your Console language. Check the number of loaded rule groups before treating an empty list as a healthy system.

For planned work, a Federated Query administrator selects **Silence**, sets a duration and enters a reason. This hides matching alerts for everyone. Use **Lift silence** to end it early. Check **Alert history** for the chosen range and review the silence history to see who acted and when.

The **Home** panel lists unresolved run failures from the past 24 hours. Open the **Notifications** bell for more failures within your scope. See [Sharing and notifications](../govern/sharing.md).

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
8. If the Iceberg catalog is enabled, read a sample table and check its snapshots. Try signing in to the admin UI if that UI is also enabled.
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

Scrape `/actuator/prometheus` internally for dbt runner, Compute, Ingestion and the standalone orchestrator when deployed. Check each scrape target in Prometheus. The Iceberg catalog uses a separate management port for health probes.

Useful metrics:

| Metric | Source | Use |
|---|---|---|
| `dbt_runs_finished_total{kind,status,trigger}` | dbt runner | Distinguish dbt and in-project Pipeline outcomes by trigger. |
| `orchestrator_runs_finished_total{status,trigger}` | Orchestration service | Track standalone Pipeline outcomes by trigger. |
| `ingest_freshness_allowed_seconds` | Ingestion | Schedule-based lag allowance for each flow. |
| `compute_runs_active` | Compute | Active runs and sessions against the concurrency limit. |
| `compute_runs_finished_total{status,trigger}` | Compute | Failure rate by trigger, separating watched and unattended runs. |
| `compute_stream_jobs_running` | Compute | Running streaming jobs. |
| `ingest_consecutive_failures` | Ingestion | Consecutive failures per ingestion. |
| `ingest_watermark_lag_seconds{lane}` | Ingestion | Watermark lag against the source. |
| `ingest_runs_active{status}` | Ingestion | Queued or running runs. |

### Bundled Prometheus rule groups

| Group | Signals |
|---|---|
| `platform` | Missing containers, memory pressure, restarts, JVM heap, disk usage reaching 85% or 95%, scrape failures. |
| `dbt` | Scheduled dbt failures and in-project Pipeline failures. |
| `orchestrator` | Standalone Pipeline failures triggered by cron or an upstream run. |
| `endpoints` | Unavailable or slow Federated Query or Keycloak endpoints. |
| `ingestion` | Repeated failures, stopped flows, stale data, stream lag or queue growth. |
| `compute` | Failed runs, high utilization or a drop in running streaming jobs. |

For batch flows, `IngestionStale` fires when watermark lag exceeds the schedule-based allowance for 10 continuous minutes. Check the last two scheduled occurrences, even if runs succeeded without bringing in new complete data. Paused and manual-only flows do not raise this alert.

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

Administrators can open **Settings** › **System** › **Support** › **Platform diagnostics**. Check Federated Query and enabled services including Ingestion, the orchestrator, dbt runner, Compute and Hanas Catalog. Use **Copy report** and review the contents before sharing.

Use the bundled script instead of gathering logs by hand:

```bash
HANAS_DEPLOYMENT=acme tools/collect-diagnostics.sh
```

It produces a `.tar.gz` with tool versions, node state, release history, resources and events per namespace, and `describe` plus logs for every pod. `SUMMARY.md` at the root lists the top failures first. Secrets are redacted: values from the secret file and `user:pass@` in URLs become `***`; Kubernetes Secret values are never collected.

A release that fails during `helmfile sync` runs the script once automatically. Set `DIAGNOSTICS_ON_FAILURE=false` to disable it.

:::caution Current limitations

Helmfile does not deploy the monitoring stack. The sample Alertmanager configuration stores silences without delivering external notifications. Configure and test receivers before relying on them for on-call coverage.

:::

## Next

- [Troubleshooting](troubleshooting.md).
- [Backup and recovery](backup-recovery.md).
- [Install with helmfile](install.md).
