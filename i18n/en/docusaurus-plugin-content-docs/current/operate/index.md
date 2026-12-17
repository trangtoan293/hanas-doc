---
title: Operations overview
sidebar_label: Operations
sidebar_position: 0
description: Deploy, configure, and maintain Hanas Data Platform on Kubernetes with helmfile, per deployment and per module.
---

Hanas Data Platform runs on Kubernetes through a single helmfile, with centralized configuration for images, environment, and each deployment. This section is for platform administrators, infrastructure teams, and service operators.

This section covers installation, gateway configuration, identity management, upgrades and recovery.

:::note Scope

This guide reflects the installer and Hanas Console reviewed on 17 December 2026. The installer’s pinned images include the Table Maintenance and Platform health screens; the services behind them are deployed separately.

:::

## Choose a guide by task

| Page | Contents |
|---|---|
| [Deployment architecture](deployment-architecture.md) | Modules, deployments, components, network boundaries, and dependency order between releases. |
| [System requirements and sizing](requirements.md) | Infrastructure prerequisites, CPU, RAM, PVCs, and how to plan resources. |
| [Install with helmfile](install.md) | Choose a package, prepare secrets, apply, create routes, and verify after installation. |
| [Configuration reference](configuration.md) | Modules, infrastructure features, URLs, storage, sizing, and secret key names. |
| [API gateway and domains](gateway.md) | Automatic APISIX routes, the nginx edge alternative, DNS, and forwarded headers. |
| [Authentication and SSO](identity.md) | Realm, clients, roles, token exchange, and the two URL layers. |
| [Manage users, groups, and roles](user-management.md) | Create accounts, assign application roles, and verify data permissions. |
| [Configure AI models](ai-models.md) | Providers, default models, and endpoints for Kapas. |
| [Upgrade and rollback](upgrade.md) | Change images, handle migrations, and return to a previous version. |
| [Backup and recovery](backup-recovery.md) | Backup scope, encryption keys, and dependency-ordered recovery. |
| [Health checks and monitoring](health-checks.md) | Smoke test, Platform health, Prometheus alerts and service diagnostics. |
| [Troubleshooting](troubleshooting.md) | Known symptoms, causes, and fixes. |

:::note Conditions

[Table Maintenance](../query/table-maintenance.md) requires a separately deployed maintenance service, scheduler, optimizer and PostgreSQL. Helmfile does not yet accept `maintenance` in `modules`. To monitor resources in **Platform health**, connect User API to Prometheus. See [Installation](install.md).

:::

## Three configuration layers

The installer splits configuration into three layers, loaded in order with later layers overriding earlier ones.

| Layer | File | Contents |
|---|---|---|
| Images | `environments/images.yaml` | Repository, tag, and digest for every custom image. |
| Environment | `environments/local.yaml` | Hosts, namespaces, realm, `features`, storage, default sizing. |
| Deployment | `environments/deployments/<name>.yaml` | `modules`, `existing`, hosts, and sizing for one customer. |

Every deployment shares one codebase and one image set. The difference lives only in the configuration file and its companion secret file, which is why the lite edition is just another deployment.

## Operations cycle

```mermaid
flowchart LR
  A["Choose package and infrastructure"] --> B["Prepare secrets and configuration"]
  B --> C["Apply and create routes"]
  C --> D["Verify functions"]
  D --> E["Monitor and back up"]
  E --> F["Upgrade with control"]
  F --> D
  E --> G["Practise recovery"]
  G --> D
```

On a first installation, read the architecture and requirements before filling in configuration. Once releases are deployed, complete the access path and verify sign-in with a regular account.

During operations, keep a record of the release configuration, image digests, module list, and check results. When schema or storage changes, that record identifies the data set and version to recover together.

## Responsibility boundaries

The installer creates application workloads, in-cluster datastores, and initialization Jobs for the configuration you choose. Kubernetes, StorageClass, gateway, DNS, and TLS certificates must be prepared in the deployment infrastructure.

| Scope | Responsibility to assign |
|---|---|
| Infrastructure | Nodes, networking, DNS, storage, gateway, and image pull. |
| Platform | Helmfile configuration, images, migrations, secrets, and application state. |
| Identity | Keycloak realm, administrator accounts, groups, roles, and credential lifecycle. |
| Data | Source permissions, object storage, checkpoints, schedules, and consistency during restore. |
| Off-cluster services | Endpoints, credentials, network, and availability of AI or data source integrations. |

Assign an owner for each scope before accepting an environment. A Ready application does not prove that sign-in, queries, and scheduled runs work correctly.

## Limits to know

:::caution Current limitations

The sample configuration runs a single replica for most components and uses standalone MinIO. Test high availability, backup and recovery procedures in your deployment.

:::

Changing the module list or turning off a feature can remove releases on the next apply. Review the diff and assess related data before changing anything.

Backups must cover datastores, PVCs, object storage, the Iceberg catalog database, and the matching encryption keys. A single dump or snapshot does not prove the platform can recover from an incident.

The smoke test catches deployment and connectivity faults, but you still need functional checks. In particular, verify permissions with a restricted account and practise a restore in a separate environment.

## Next

- [Understand the deployment architecture](deployment-architecture.md).
- [Prepare resources and storage](requirements.md).
- [Install with helmfile](install.md).
