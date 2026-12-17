---
title: Lineage
sidebar_label: Lineage
sidebar_position: 4
description: View upstream and downstream relationships between data assets, the sources that produce lineage, and current limitations.
---

Lineage in Hanas Data Platform shows where a dataset gets its data and which assets use the result. You can use the graph to trace data to its source, inspect transformations, or assess the impact of a schema change.

## Concepts

| Component | Meaning |
|---|---|
| Upstream | An asset that supplies data to the dataset you are viewing. |
| Downstream | An asset that uses the dataset, such as a view, dbt model, or dashboard. |
| Table-level lineage | A relationship between datasets. |
| Column-level lineage | A mapping from output columns to source columns when sufficient information is available. |
| Transformation node | An intermediate step, such as a SQL statement, stored procedure, or Ingestion flow. |

## View lineage

:::note Requirements

The deployment must enable the Data Governance module, and your account needs permission to view the dataset. The related nodes you see depend on collected metadata and your access. See [Data access control](access-control.md).

:::

1. Find the dataset in **Data Governance** in Hanas Console and open its details page.
2. Open **Lineage** and select **Explorer** to view the upstream and downstream graph.
3. Select a node to inspect its details. Expand the branches related to the change you are considering.
4. Open the column list on a dataset node to trace column relationships when the graph has the corresponding data.
5. Select **Impact Analysis** to list related assets by degree and use filters to narrow the list.

For example, before changing a column in a transactions table, open downstream lineage to find related views and reports. If the graph has column-level lineage, follow it to identify the output columns that depend on the change directly.

### Add lineage from SQL

:::note Requirements

You need editor access and permission to view the dataset. Console shows **Add lineage from SQL** when the dataset has no upstream lineage from metadata collection.

:::

1. In **Lineage**, select **Add lineage from SQL**.
2. Paste the SQL that produced the relationship, such as `CREATE TABLE … AS SELECT`, `INSERT INTO … SELECT`, or `MERGE INTO …`.
3. Enter **Context (optional)** if the table names in the SQL need a default path for resolution.
4. Select **Check** to review proposed edges, column-level results, and the reasons for any skipped statements.
5. Select **Save lineage** to save the valid edges.

You can also use a `SELECT` that defines the open dataset. In a script with write statements, the catalog processes writes related to the dataset you are viewing. Probe queries and statements that cannot be parsed may be skipped.

### View SQL and edit lineage through the API

The Hanas Catalog API does not return transformation SQL when any related dataset already in the catalog is hidden from the viewer. When editing an edge through the API, the viewer needs access to the target, which must be in the catalog; a source dataset already in the catalog must also be visible. A source table that has not been collected can still be referenced by its identifier. See [Hanas Catalog API](../develop/catalog-api.md).

## Where lineage comes from

| Source | Relationships it can provide |
|---|---|
| Metadata ingestion | Relationships between datasets, jobs, and dashboards when the connector provides the metadata. |
| dbt | Relationships among sources, models and built tables from project artifacts for the shared target. |
| Compute | The catalog receives output tables and check results. Tracing inputs requires collected or declared lineage edges. |
| View and job SQL | Table and column relationships when the catalog can resolve the SQL and schema. |
| Ingestion | The source table, ingestion flow, and target table, when the destination is linked to Federated Query source. |
| Manual declaration | Edges added by editors from SQL or through the API. |

### Beyond Federated Query

On a Federated Query dataset’s **Lineage** page, open **Lineage across systems (Data Governance)** at the upper left of the graph. The panel lists upstream and downstream assets beyond Federated Query, including dbt models, ingestion flows and source tables. A source known only through lineage can appear before its full metadata is available.

:::note Requirements

The panel needs the Data Governance module and a matching dataset in Hanas Catalog. Ingestion lineage requires a destination linked to Federated Query and a target table in a container that an administrator configured for a Hanas source.

:::

Linked entries open the corresponding asset or flow. Select **Open full lineage in Data Governance** to view the catalog graph in the same Hanas Console.

### Find failing checks on input tables

1. Open **Quality** in dbt Studio or **Data quality** in Compute Engine and select a check on the table under investigation.
2. Review **Failing inputs** for upstream tables with current failures, nearest first. The catalog looks up to three lineage steps back. A dbt node adds no separate step. Tables with warnings alone are excluded.
3. Select an input to open its **Quality** tab in Data Governance. Compare the failing rule and timestamp with the target table’s run before attributing the failure to that input.

:::note Requirements

Only visible tables are listed. The section is hidden if Data Governance is unavailable, the check lacks a Federated Query table path or the catalog cannot respond. An empty list covers only the known lineage.

:::

## Current limitations

:::caution Current limitations

- The graph reflects collected or declared relationships. A source table that has yet to be collected may appear as a reference only.
- Project lineage in dbt Studio displays table-level relationships from the manifest. Column-level lineage in Hanas Catalog depends on the metadata and schemas available there.
- The parser may skip Federated Query-specific SQL syntax. Review the status of each statement in **Check** before saving.
- **Save lineage** adds relationships. Use the API to remove previously declared edges when changing a table-level relationship. Manage connector-collected edges through the metadata source.

:::

## Troubleshooting

| Symptom | Resolution |
|---|---|
| The **Lineage** tab is empty | Check the relevant source metadata and your access to the dataset. |
| Column lineage is missing | Check whether the catalog has collected the relevant table schemas, then review **Check** if you are using SQL. |
| **Add lineage from SQL** is missing | Check the editor access level and whether the dataset already has collected upstream lineage. |
| The extended lineage panel has no results | Check that the catalog has the dataset and that its tables fall inside a Hanas source scope, because ingestion lineage is only written for that scope. |

## Next steps

- [Run, test, and schedule dbt](../transform/dbt-runs.md)
- [Metadata ingestion](metadata-ingestion.md)
- [Hanas Catalog API](../develop/catalog-api.md)
