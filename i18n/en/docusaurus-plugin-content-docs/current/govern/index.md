---
title: Catalog & Data Governance
sidebar_label: Catalog & Data Governance
sidebar_position: 0
description: The role of Hanas Catalog, how it differs from Federated Query's execution catalog, and the data governance guides.
---

Hanas Catalog helps you find, describe, and track data assets in Hanas Data Platform. This section is for data stewards, analytics engineers, and administrators who need to identify where data comes from, who owns it, and who can access it.

In the Hanas Console sidebar, select **Data Governance** to open metadata search. It has its own entry beside **Connections**, with **Glossary**, **Tags**, and **Metadata ingestion** as submenu items. **Metadata ingestion** appears for users with Data Governance admin access.

:::note Requirements

The deployment must enable the Data Governance module. Which assets you can see depends on your access and the metadata collected.

:::

## Two kinds of catalog in the platform

| | Federated Query execution catalog | Hanas Catalog |
|---|---|---|
| Purpose | Find sources, workspaces, folders, tables, and views to query. | Discover, describe, label, and trace data assets. |
| Information it manages | Objects that Federated Query uses to read and write data. | Metadata from connectors and information added by editors. |
| Actions | Run SQL, create views, configure Reflections, and grant object permissions. | Search, edit descriptions, apply tags and terms, and view lineage. |
| Scope | Objects managed by Federated Query. | Can include dbt models, Superset assets, and tables in source systems. |

The catalog applies Federated Query visibility when showing related assets. dbt and Superset assets also have service-specific access requirements. See [Data access control](access-control.md).

```mermaid
flowchart LR
  SRC["Metadata sources"] --> ING["Metadata ingestion"]
  DBT["dbt run"] -->|"Sends a refresh request"| ING
  LOAD["Ingestion run"] -->|"Catalog reads changes"| ING
  COMP["Compute run"] -->|"Tables and check results"| ING
  ING --> CAT["Hanas Catalog"]
  CAT --> V["Search, dataset details, and lineage"]
```

## Check a table before using it

1. Open the [dataset details](catalog.md) and compare the update time with the last load. If [Table Maintenance](../query/table-maintenance.md) recognizes the table and you have access, the right panel shows its maintenance status.
2. Open **Quality** to review dbt tests and Compute checks. If a check fails, trace [lineage](lineage.md) to identify the inputs to investigate.
3. If a table or result is missing, ask an administrator to check **Metadata ingestion** › **Automatic updates** for the last successful update and the cause of any interruption.

## Pages in this section

| Page | Content |
|---|---|
| [Search and discover data assets](catalog.md) | Search, filter, and read the dataset details page. |
| [Metadata ingestion](metadata-ingestion.md) | Create sources, test connections, monitor runs, and refresh on events. |
| [Glossary, tags, and ownership](glossary-and-tags.md) | Define business terms, label assets, and assign owners. |
| [Lineage](lineage.md) | View upstream and downstream relationships and add lineage from SQL. |
| [Data access control](access-control.md) | Identify application permissions, object grants, and row and column policies. |
| [Sharing and notifications](sharing.md) | Learn about sharing permissions and notifications for failed runs. |

## Permissions in Hanas Catalog

Hanas Catalog has three access levels. Viewers read metadata, editors update it, and admins also manage metadata sources. Signed-in users default to viewer when their token has no Data Governance role.

## Next steps

- [Search and discover data assets](catalog.md)
- [Metadata ingestion](metadata-ingestion.md)
- [Naming conventions](../transform/naming-conventions.md)
