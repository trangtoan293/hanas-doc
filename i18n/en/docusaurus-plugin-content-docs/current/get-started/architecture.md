---
title: Platform Architecture
sidebar_label: Platform architecture
sidebar_position: 2
description: The layers of Hanas Data Platform, the actual components of each module, the end-to-end data flow, and the identity flow when queries run on behalf of a user.
---

import Diagram from '@site/src/components/Diagram';

Hanas Data Platform combines SQL queries, lakehouse storage, and modules for processing, governance, semantics, and analytics. This page describes each component's responsibilities and the identities services use when reading data.

## Platform layers

| Layer | Components | Responsibilities |
|---|---|---|
| Interface and identity | Hanas Console, User API, Keycloak | Navigation, SSO, and user, group, and role management. |
| Query | Federated Query | Query connected sources and lakehouse tables, and manage views, jobs, and Reflections. |
| Storage | Apache Iceberg, Iceberg catalog, object storage | Manage tables, table metadata, snapshots, and data files. |
| Ingestion and transformation | Ingestion, dbt runner, Pipeline, hanas-compute, and Spark Operator | Load data, run models, orchestrate steps, and run Spark. |
| Lakehouse maintenance | Table Maintenance, scheduler, optimizer, PostgreSQL | Store schedules in Iceberg table properties, rewrite files and record changes. |
| Governance and semantics | Hanas Catalog, Ontology API | Collect metadata, manage lineage, and map business models to data. |
| Analytics and AI | Apache Superset, Kapas | Build BI dashboards and answer questions using the available tools. |
| Monitoring | User API, Prometheus, Alertmanager | Supply resource data, alerts and silence history for [Platform health](../operate/health-checks.md). |

<Diagram name="00-toan-canh" alt="Hanas Data Platform architecture" />

## Core components

Hanas Console, User API, Keycloak, and Federated Query make up the core. Helm can use existing services when the deployment configuration points to them. **Home**, **Connections**, and **SQL Studio** support everyday work. **Overview**, **Engine**, and **Settings** are administration areas.

Federated Query runs interactive queries against supported sources, including Iceberg tables. You can save SQL definitions as views, track jobs, and configure Reflections. For external clients, see the interfaces listed in [Integrations](../develop/index.md).

In the lakehouse, object storage holds Apache Iceberg data files, table metadata, and snapshots. The Iceberg catalog lets Federated Query and processing engines locate tables and their metadata. The installer can deploy an Iceberg REST catalog. Hanas Catalog supports discovery and governance of business metadata.

## Optional modules

:::note Requirements

The Helm module list determines which components are installed or connected to existing services. Console uses the selection to limit menus, shortcuts, and associated pages. Feature flags and user permissions still apply within a selected module.

[Table Maintenance](../query/table-maintenance.md) and monitoring require separate deployment. Helmfile does not yet accept `maintenance` in `modules`.

:::

| Module | Components and execution flow |
|---|---|
| **Ingestion** | Ingestion service manages flows, schedules, logs, and checkpoints. Console obtains source and destination lakehouse configuration from connections the user can access. The engine depends on the source type and sync mode. For example, OLake supports compatible database and Kafka sources, and dlt handles REST API sources. OLake runs as a worker process or a Kubernetes Job, depending on configuration. |
| **Table maintenance** | The service checks Federated Query access and writes schedules through the Iceberg catalog or Hive Metastore. Optimizers read and write files in object storage. |
| **dbt Studio** | The dbt runner manages projects, Git, and dbt runs. Models execute on the target engine of the connection, such as Federated Query or Spark for projects configured to use Compute Engine. |
| **Pipeline** | Orchestrates steps and schedules by dependency. The current Helm configuration uses the engine integrated with the dbt runner. The source also supports a separate orchestration service backed by Temporal when that service is deployed and Console is configured to use it. |
| **Compute Engine** | hanas-compute accepts run requests and creates SparkApplication resources. Spark Operator creates Spark drivers and executors on Kubernetes. Compute uses the dbt runner's project infrastructure. |
| **Data Governance** | Hanas Catalog uses an API and an ingestion runner to support search, glossary, tags, ownership, and lineage from collected metadata. |
| **Ontology** | The Ontology API serves object types, link types, and metrics bound to datasets. Definitions and state are stored in PostgreSQL. The graph worker is an optional component for graph tasks. |
| **Kapas** | Agents call services using their configured tools and grants. The installer uses PostgreSQL with a vector extension and Redis for Kapas. |
| **Analytics** | Apache Superset serves BI datasets, charts, and dashboards in Console. |

## End-to-end data flow

1. Connect a source in **Connections** for direct queries or use Ingestion to load data into Iceberg tables.
2. Run dbt models or Spark to standardize data. Use Pipeline when you need to orchestrate dependent steps.
3. Save SQL as a reusable view. When using Ontology, map datasets to object types or metrics.
4. Read data through **SQL Studio**, a BI application, or an agent with the required access. Look up collected metadata and lineage in Hanas Catalog.

## Identity flow

When you run SQL in Console, Federated Query checks source, table, and view permissions against your session. Kapas can use a Federated Query token from Console. When that token is unavailable and the integration is configured, Kapas can exchange your Keycloak token for a Federated Query token.

When reusing Federated Query, Console can sign in through Keycloak with PKCE and exchange the token for a Federated Query session. The Console proxy can reach HTTPS backends behind a gateway. Compute uses its own `/compute-api/` prefix.

:::note Requirements

Token exchange requires client configuration, exchange permissions in Keycloak, and a corresponding External Token Provider in Federated Query. See [Authentication and SSO with Keycloak](../operate/identity.md).

:::

:::caution Current limitations

Spark and Ingestion can read or write directly through a catalog and object storage using configured credentials. Check access permissions at those points. When you embed Kapas, the host application must supply credentials that meet the integration contract. See [Embed Kapas in an application](../develop/kapas-embed.md).

:::

## Next

- [Key concepts](concepts.md)
- [Deployment architecture](../operate/deployment-architecture.md)
- [Authentication and SSO with Keycloak](../operate/identity.md)
- [Get to know Hanas Console](console-tour.md)
