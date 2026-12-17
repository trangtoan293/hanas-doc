---
title: Connect data
sidebar_label: Connect data
sidebar_position: 0
description: Connect sources for direct queries, upload files through SQL Studio, or ingest data into the Iceberg lakehouse.
---

This section shows data engineers and data administrators how to bring data into **Hanas Data Platform** from **Hanas Console**.

| Approach | Where the data lives | When to use it |
|---|---|---|
| Direct query | Data stays in the source system. Federated Query caches metadata for queries. | Explore data or compare results with the source system. |
| File upload | The file and its dataset are stored in your home space. | Query a local file, such as reference data for a one-off analysis. |
| Lakehouse ingestion | An ingestion flow writes data to Apache Iceberg tables. | Run recurring analytics, retain change history, or move most queries to the lakehouse. |

```mermaid
flowchart LR
  C["Connections"] -->|"Direct query"| Q["Federated Query"]
  C -->|"Compatible source and destination catalog"| I["Ingestion"]
  A["Kafka or REST API connection"] --> I
  I --> T["Iceberg tables"]
  T --> Q
  U["File in home space"] --> Q
  Q --> S["SQL Studio"]
```

**Connections** lists Federated Query sources, lakehouses, and connections used only for Ingestion. Check how many flows use a connection before editing it. For REST APIs, verify how the API returns records and paginates responses so the flow reads all pages.

For a compatible database table, select **Load into Lakehouse** from the details panel to open the wizard with the source and table selected. The destination updates with each run's results, including when the flow reads changes through CDC.

:::note Requirements

The deployment must enable the Ingestion module to show **Ingestion Flows** and **Load into Lakehouse** for compatible tables. File uploads depend on Federated Query configuration.

:::

## Pages in this section

| Page | What it covers |
|---|---|
| [Direct query data sources](./data-sources.md) | Add a source, configure metadata, format files, and preview tables. |
| [Upload files](./file-upload.md) | Save a local file as a dataset in your home space from **SQL Studio**. |
| [Ingest data into the lakehouse](./ingestion.md) | Choose a load goal, check the source and destination, configure tables, and share flows. |
| [Schedules, checkpoints, and reruns](./ingestion-schedules.md) | Set schedules, monitor watermarks, read logs, and recover from failed runs. |

To run dbt after a successful load, put both Steps in one [Pipeline](../transform/pipelines.md) on the Temporal engine. Check the flow's own schedule to avoid duplicate runs.

## Next steps

- [SQL Studio](../query/sql-studio.md)
- [Reflection](../query/acceleration.md)
- [Metadata ingestion](../govern/metadata-ingestion.md)
