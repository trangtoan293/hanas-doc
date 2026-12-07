---
title: Support and maintenance
sidebar_label: Support and maintenance
sidebar_position: 4
description: Support channels, severity levels, the request handling process, and the maintenance and patching process for Hanas Data Platform.
---

This page covers support requests, diagnostic collection, and maintenance for Hanas Data Platform.

:::note Scope of commitments

Your service contract defines response and recovery times, support hours, and uptime targets.

:::

## Support channels

Record the details confirmed at handover in your operations handbook.

| Item | Content |
|---|---|
| Channel to open a request (ticket system, email, or phone) | Per the service contract |
| Support hours and holidays | Per the service contract |
| Your organization's point of contact | Designated by your organization at handover |
| Hanas support point of contact | Per the service contract |
| Maintenance window | Agreed between both parties |

Record the impact, owner, and timestamp in the ticket. Use the approved access process if support needs access.

## Information to provide

Include the following information in the ticket.

| Information | What to include |
|---|---|
| Contact person | Full name, organization, email or phone number |
| Environment | Deployment name, cluster, namespace, and enabled modules |
| Time | When it started, how often, and the most recent occurrence |
| Impact | The services, datasets, pipelines, or user groups affected |
| Symptoms | Error messages, job IDs, pipeline or dbt run IDs |
| Already tried | The actions taken and their results |
| Version | Image tag or digest, see [Components and versions](components-and-versions.md) |
| Evidence | Diagnostics bundle, logs, screenshots, with secrets and sensitive data masked |

For slow or failed queries, attach the job ID and profile. See [Job history](../query/jobs.md) and [Troubleshooting](../operate/troubleshooting.md).

Run the following command from the installer directory. Replace `my-deployment` with your deployment name. For the default environment, run the script without setting `HANAS_DEPLOYMENT`.

```bash
HANAS_DEPLOYMENT=my-deployment tools/collect-diagnostics.sh
```

The script creates a `.tar.gz` archive with tool versions, node status, release information, and data from the collected namespaces. Open `SUMMARY.md` in the archive to find workloads that are not ready, failed Jobs, and warning events.

:::caution Current limitation

The script redacts the secret values and patterns it recognizes. Review `SUMMARY.md`, logs, and diagnostic files before sharing. Remove identifiers, internal URLs, and any remaining sensitive values.

:::

## Severity levels

| Level | Criteria | Example |
|---|---|---|
| Level 1, critical | The production system is completely down or a large part is down. wide impact or a security incident. | Loss of platform access or a suspected data leak. |
| Level 2, high | A production function is failing with a limited workaround. | A main pipeline fails repeatedly. queries cannot serve a large user group. |
| Level 3, normal | Partial degradation that does not block critical business operations. | One dataset runs slowly. one connector fails but can be backfilled. |
| Level 4, request | Questions, configuration requests, or non-urgent changes. | Asking for guidance, suggesting optimizations. |

The contract defines target times by severity. Report security incidents to the management contact immediately.

## Request handling process

```mermaid
flowchart TD
  A["Submit request"] --> B["Check information and classify level"]
  B -->|"Missing information"| A
  B --> C["Remote analysis"]
  C -->|"Can be resolved"| F["Post-fix verification"]
  C -->|"Needs a specialist"| D["Escalate"]
  D --> F
  F --> G["Report result and cause"]
  G --> H["You confirm and close the ticket"]
```

1. The support side checks that the information is complete, identifies the service and severity, and acknowledges the ticket.
2. Check service status, alerts, recent changes, and the scope of impact.
3. Escalate when a specialist is needed, the issue recurs, data loss or a security breach is suspected, or an infrastructure change is required.
4. Every production change has a change record, a rollback plan, an approver, and a post-change verification step.
5. A temporary measure (workaround) must state the risk, the time limit for its use, and the action for the root fix.
6. Record the cause, impact, disruption time, and preventive actions. Confirm the result before closing the ticket.

## Maintenance process

Record the change, operator, approver, and verification results for each maintenance session.

| Reference cycle | Main content |
|---|---|
| Daily | Service status, failed jobs and pipelines, storage capacity, alerts, the latest backup. |
| Weekly | Queues and retries, Iceberg table health (small files, snapshots), ingestion logs. |
| Monthly | Overall check, capacity and performance trends, permission review, certificate and secret expiry, a sample restore test. |
| Quarterly | Scoped recovery drill, capacity and RBAC review. |
| On request | Optimization, version upgrades, source expansion, alert handling. |

Adjust the reference schedule for the contract, data growth, and operations calendar.

:::note Requirements

When the installer deploys PostgreSQL for dbt runner, a CronJob creates a nightly dump on a separate PVC by default. See [Backup and recovery](../operate/backup-recovery.md) for checking the dump and keeping a copy outside the cluster.

:::

### Maintenance steps

1. Define the scope, risks, maintenance window, and success criteria.
2. Check the backup, restore point, access, configuration, and rollback plan.
3. Notify stakeholders of the schedule and the scope of impact.
4. Follow the checklist and record timestamps and results. Keep secret values in the approved store.
5. Verify service status, sign-in, queries, schedules, and permissions. See [Health checks and monitoring](../operate/health-checks.md).
6. Update the change record, report, and remaining tasks.

:::caution Current limitations

Do not delete production objects, snapshots, or tables without a backup, approval, and a recovery plan. Tasks such as expiring snapshots, deleting orphan files, and compaction must run according to the agreed policy.

:::

## Patching and version update process

When patching or upgrading an image, record the deployment name and the intended tag or digest. Use helmfile to inspect and apply the approved configuration.

1. Read the change notes and, if any, warnings about migrations or new environment variables from the development team.
2. Back up datastores, PVCs, object storage, and related encryption keys. See [Backup and recovery](../operate/backup-recovery.md).
3. Test in a separate environment with representative data, checking the sign-in, query, and schedule run flows.
4. Update the image tag or digest, review `helmfile diff`, and have the responsible person approve it.
5. Apply during the maintenance window, monitoring migrations and release status.
6. Verify after the upgrade. If an incident occurs, choose a rollback option according to [Upgrade and rollback](../operate/upgrade.md).

Some versions have one-way migrations, so rolling back an image may need to be combined with a data restore. Record the list of tags or digests before and after the update, per [Components and versions](components-and-versions.md).

## Maintenance report

Record the reporting period, scope, operating metrics, backup results, incidents, and prioritized actions. Store the report and both parties’ confirmation in the ticket system or an approved repository.

## Next

- [Troubleshooting](../operate/troubleshooting.md).
- [Upgrade and rollback](../operate/upgrade.md).
- [Components and versions](components-and-versions.md).
