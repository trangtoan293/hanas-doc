---
title: Glossary
sidebar_label: Glossary
sidebar_position: 1
description: Alphabetical glossary of Hanas Data Platform terms, each with a short definition and a link to the related page.
---

This glossary explains terms used throughout Hanas Data Platform documentation, in alphabetical order. For core concepts, see also [Core concepts](../get-started/concepts.md).

## A

**Action**: an operation on an object type, governed by the Ontology submit and approval policy. See [Actions and change requests](../ontology/actions.md).

**Agent** (Kapas): an AI entity with its own prompt, skills, and tools. See [Agents, skills, and tools](../kapas/agents.md).

**Analytics**: the Console area that embeds Apache Superset for building charts and dashboards. See [Analytics with Superset](../bi/superset.md).

**Apache Arrow Flight**: a high-performance data transfer protocol that SQL clients use to fetch results. See [JDBC, ODBC, and Arrow Flight](../develop/sql-clients.md).

**Asset** (catalog asset): a metadata object in Hanas Catalog. See [Search and discover data assets](../govern/catalog.md).

## B

**Bronze, Silver, Gold**: the layers of the medallion architecture, from raw data to analysis-ready data. See [Modeling standards](../transform/modeling-standards.md).

## C

**Cardinality**: the number of relationships between two object types (one-to-one, one-to-many, many-to-many). See [Ontology concepts](../ontology/concepts.md).

**Catalog**: see Hanas Catalog and Iceberg catalog.

**Checkpoint**: a marker of the progress of an Ingestion flow, used to resume or rerun. See [Schedules, checkpoints, and reruns](../connect/ingestion-schedules.md).

**Compaction** merges small files in an Iceberg table to reduce the number of files read. See [Table Maintenance](../query/table-maintenance.md).

**Compute**: the environment that runs Spark, PySpark, and notebooks on Kubernetes; in Console it is the **Compute Engine** menu. See [Compute](../transform/compute.md).

**Concept**: a business concept in the Ontology model. See [Ontology concepts](../ontology/concepts.md).

**Connections**: the Console menu to view and add sources and browse data. See [Hanas Console tour](../get-started/console-tour.md).

**Connector**: a component that connects to a specific type of data source. See [Directly queryable data sources](../connect/data-sources.md).

## D

**Dashboard** is a display for data. In Analytics, a dashboard brings together Apache Superset charts. Ontology has a dashboard in Preview. See [Analytics with Superset](../bi/superset.md) and [Dashboard on ontology data](../ontology/dashboard.md).

**Data Vault**: a modeling method that uses hubs, links, and satellites. See [Modeling standards](../transform/modeling-standards.md).

**dbt**: a tool that transforms data with SQL models. See [dbt Studio](../transform/dbt-studio.md).

**dbt project**: a collection of dbt models, tests, and configuration. See [dbt Studio](../transform/dbt-studio.md).

**Deployment** is the installation configuration for an environment. The installer uses `HANAS_DEPLOYMENT` to select a file in `environments/deployments/`. See [Install with helmfile](../operate/install.md).

**Dimension** is an attribute used to group data for aggregation. See [Metrics](../ontology/metrics.md).

## E

**Engine**: a group of resources that executes queries in Federated Query. See [Engines, queues, and workload orchestration](../query/workload-management.md).

**External BI**: a BI tool outside Console that connects to Federated Query. See [Connect external BI tools](../bi/external-bi.md).

## F

**Folder**: a directory that holds views and datasets in a workspace. See [Workspaces, folders, and views](../query/spaces-and-views.md).

## G

**Glossary term**: a business term defined in Hanas Catalog. See [Glossary, tags, and ownership](../govern/glossary-and-tags.md).

**Grant**: a permission given to a user or role on a data object. See [Data access control](../govern/access-control.md).

**Group**: a collection of users in Keycloak. See [Manage users, groups, and roles](../operate/user-management.md).

## H

**Hanas Catalog**: the metadata store that supports search, glossary, tags, ownership, and lineage. See [Catalog and data governance](../govern/index.md).

**Hanas Console**: the platform's shared web UI. See [Hanas Console tour](../get-started/console-tour.md).

**Helmfile**: a tool for declaring multiple Helm releases on Kubernetes. See [Install with helmfile](../operate/install.md).

## I

**Iceberg catalog** is a service that resolves Iceberg table names to the locations of their metadata files in object storage. See [Iceberg tables](../query/iceberg-tables.md).

**Iceberg table**: a lakehouse table in Apache Iceberg format. See [Iceberg tables](../query/iceberg-tables.md).

**Ingestion**: the service that loads data from sources into Iceberg tables. See [Load data into the lakehouse](../connect/ingestion.md).

**Ingestion flow**: a load flow made up of a source, a destination, a schedule, and checkpoints. See [Load data into the lakehouse](../connect/ingestion.md).

**Sharing** (Ingestion): granting view, run, edit, or manage on an ingestion flow to a user or group. See [Sharing](../govern/sharing.md).

**Interface** (Ontology): a shared contract that multiple object types can implement. See [Ontology concepts](../ontology/concepts.md).

## J

**JDBC, ODBC**: driver standards for applications and BI tools to query through SQL. See [JDBC, ODBC, and Arrow Flight](../develop/sql-clients.md).

**Job**: one SQL execution in Federated Query. See [Job history and query profiles](../query/jobs.md).

## K

**Kapas**: the Hanas AI layer with conversations, agents, and tools. See [Kapas AI](../kapas/index.md).

**Keycloak**: the identity and SSO service. See [Authentication and SSO with Keycloak](../operate/identity.md).

## L

**Lakehouse**: a storage architecture that combines the flexibility of a data lake with the query capability of a data warehouse. See [Platform architecture](../get-started/architecture.md).

**Lineage**: the upstream and downstream relationships between data assets. See [Lineage](../govern/lineage.md).

**Link type**: a relationship between two object types in the Ontology. See [Ontology concepts](../ontology/concepts.md).

## M

**Mapping**: the mapping of object types, properties, and relationships to datasets. See [Map the ontology to data](../ontology/mapping.md).

**Masking**: hiding or transforming column values according to a policy attached to the column, applied when querying through Federated Query. See [Data access control](../govern/access-control.md).

**Medallion**: a multi-layer architecture of Bronze, Silver, and Gold. See [Modeling standards](../transform/modeling-standards.md).

**Metadata ingestion**: collecting metadata from sources into Hanas Catalog. See [Metadata ingestion](../govern/metadata-ingestion.md).

**Metric**: an indicator with a name, a formula, and time rules in the Ontology. See [Metrics](../ontology/metrics.md).

**Module** is a group of features selected in the deployment configuration. The module list controls service installation and the corresponding entries in Hanas Console. See the [Configuration reference](../operate/configuration.md).

## O

**Object type**: describes a type of business object tied to a dataset. See [Ontology concepts](../ontology/concepts.md).

**Ontology**: the semantic layer that connects the business model with data. See [Ontology](../ontology/index.md).

**Ontology Workspace**: where you design, map, and publish an ontology. See [Ontology Workspace](../ontology/workspace.md).

**Owner**: the person or team responsible for a data asset. See [Glossary, tags, and ownership](../govern/glossary-and-tags.md).

## P

**PAT** (personal access token) is a personal token issued by Federated Query for client and script authentication. See [Integration overview](../develop/index.md).

**Physical dataset**: a table or file in a source that Federated Query has recognized. See [Directly queryable data sources](../connect/data-sources.md).

**Pipeline**: a workflow that orchestrates multiple steps. See [Pipelines](../transform/pipelines.md).

**Platform Health** provides [monitoring](../operate/health-checks.md) in Hanas Console. The **Platform health** page shows service resources, run outcomes and alerts within your access scope.

**Preflight**: a configuration check step before running an Ingestion flow. See [Load data into the lakehouse](../connect/ingestion.md).

**Profile** (query profile): the execution details of a job. See [Job history and query profiles](../query/jobs.md).

**Property**: an attribute of an object type. See [Ontology concepts](../ontology/concepts.md).

**Publish**: the step that releases an ontology version to serve users. See [Ontology Workspace](../ontology/workspace.md).

## Q

**Federated Query**: the component that executes SQL and manages views, jobs, and Reflections. See [Federated Query](../query/index.md).

**Queue**: a queue that routes queries to an engine. See [Engines, queues, and workload orchestration](../query/workload-management.md).

## R

**Record**: a specific object read from a mapped dataset. See [Ontology concepts](../ontology/concepts.md).

**Reflection**: a precomputed data structure that speeds up queries. See [Accelerate queries with Reflections](../query/acceleration.md).

A **retention policy** specifies how long to keep Iceberg snapshots and how many to retain at minimum. A table can inherit the catalog policy or override it.

**Release** is a named installation of a chart managed by Helm. The installer’s `releases` block allows release names to be overridden. See the [Configuration reference](../operate/configuration.md).

**Role** is a set of permissions assigned to a user or group. See [Manage users, groups, and roles](../operate/user-management.md).

**Row access policy**: a policy that filters rows based on who is querying, applied when querying through Federated Query. See [Data access control](../govern/access-control.md).

## S

**ServiceAccount for Compute** is the Kubernetes identity `compute-runner` created by the chart by default. The Compute container uses it to call the in-cluster Kubernetes API without a kubeconfig. See [Deployment architecture](../operate/deployment-architecture.md).

**Skill** (Kapas): a package of guidance and tools that helps an agent perform a type of task. See [Agents, skills, and tools](../kapas/agents.md).

**Smoke test** is a quick post-installation check. The installer script checks releases and workloads, internal connectivity, authentication, and public routes. The script currently reads the default environment’s configuration and secrets. See [Health checks and monitoring](../operate/health-checks.md).

**Snapshot**: the state of an Iceberg table at a point in time, used for time travel. See [Iceberg tables](../query/iceberg-tables.md).

**Source**: a connection from Federated Query to an external data system. See [Directly queryable data sources](../connect/data-sources.md).

**Spark**: the distributed processing engine used in Compute. See [Compute](../transform/compute.md).

**SQL Studio** is the area in Hanas Console where you write and run SQL. See [SQL Studio](../query/sql-studio.md).

**SSE** (server-sent events) is a mechanism for sending events from a server. Kapas uses SSE to stream responses, and Compute uses it for run events. See [Kapas API and SSE](../develop/kapas-api.md) and [Compute](../transform/compute.md).

**Superset**: the open-source BI tool used in Analytics. See [Analytics with Superset](../bi/superset.md).

## T

**Table Maintenance** is the [Iceberg maintenance module](../query/table-maintenance.md). You can schedule compaction and snapshot cleanup independently and opt in to orphan file removal.

**Tag**: a classification label attached to a data asset. See [Glossary, tags, and ownership](../govern/glossary-and-tags.md).

**Time travel**: querying an Iceberg table at an earlier snapshot or point in time. See [Iceberg tables](../query/iceberg-tables.md).

**Token exchange**: exchanging a Keycloak token for a token for the target service (RFC 8693). See [Platform architecture](../get-started/architecture.md).

## V

**View**: a saved, named SQL statement for reuse. See [Workspaces, folders, and views](../query/spaces-and-views.md).

## W

**Workspace** (space) is a logical container for folders and views. Federated Query supports grants on workspaces and folders. See [Workspaces, folders, and views](../query/spaces-and-views.md) and [Data access control](../govern/access-control.md).
