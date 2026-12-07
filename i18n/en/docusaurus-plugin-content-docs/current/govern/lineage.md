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
| dbt | Relationships between models and sources from project artifacts. |
| View and job SQL | Table and column relationships when the catalog can resolve the SQL and schema. |
| Ingestion | The source table, ingestion flow, and target table, when the destination is linked to Federated Query source. |
| Manual declaration | Edges added by editors from SQL or through the API. |

### Beyond Federated Query

On Federated Query dataset's **Lineage** page, the Hanas Catalog lineage panel appears at the upper left of the graph. The panel lists upstream or downstream assets found in the catalog, such as dbt models, ingestion flows, and tables in source systems.

:::note Requirements

The panel needs the Data Governance module and a matching dataset in Hanas Catalog. Ingestion lineage requires a destination linked to Federated Query and a target table in a container that an administrator configured for a Hanas source.

:::

Linked entries open the corresponding asset or flow. Select **Open full lineage in Data Governance** to view the catalog graph in the same Hanas Console.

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
