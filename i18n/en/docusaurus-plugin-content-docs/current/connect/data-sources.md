---
title: Query data sources in place
sidebar_label: Data sources
sidebar_position: 1
description: Add sources in Connections, configure metadata refresh, and preview data before querying with SQL.
---

This page shows you how to connect a data source to **Hanas Data Platform** for direct queries. From **Hanas Console**, you can browse tables, preview data, and open a table in **SQL Studio**.

## Concepts

| Concept | Meaning |
|---|---|
| Source | A connection to an external system. The data tree reflects the structure exposed by the connector. |
| Physical dataset | A table or file-based dataset with a format Federated Query can read with SQL. |
| View | A saved query you can reuse. A view can read a physical dataset or another view. |

The **Add Source** dialog gets its source types from Federated Query. Use the list in your environment to check which connectors you can create.

| Group | Examples |
|---|---|
| **Lakehouse Catalogs** | Iceberg REST Catalog, AWS Glue Data Catalog, Hive, Nessie, Snowflake Open Catalog, Unity Catalog |
| **Object Storage** | Amazon S3, Azure Storage, Google Cloud Storage, HDFS, NAS or a local path |
| **Databases** | PostgreSQL, MySQL, Microsoft SQL Server, Oracle, MongoDB, Snowflake |

### Connections used by Ingestion

:::note Requirements

When Ingestion is enabled, **Connections** also shows how many visible flows use each source or destination. An Ingestion copy linked to a Federated Query source counts on the same card.

:::

Under **Ingestion-only connections**, open the form for a dedicated connection such as Kafka or a REST API. These connections supply ingestion flows. To query the data with SQL, open the Iceberg table after ingestion.

Before editing a shared connection, review the other affected flows in the confirmation dialog. To delete an ingestion-only connection, first resolve any flows that still reference it. Deleting a flow and [deleting its destination tables](./ingestion.md) are separate choices.

## Prerequisites

- Permission to create a source in Federated Query.
- The source endpoint and authentication details, plus the bucket or root path if the connector requires one.
- Network access from Federated Query to the source system. To preview a table, your account needs permission to query it.

## Add a source

1. Open **Connections** under **Data Integration**.
2. Select **New Source**.
3. In **Manual Setup**, find and select the connector type.
4. Enter a name and fill in the connection fields for that connector. Open **Advanced Options** if the connector has settings you need to adjust.
5. Select **Save**. Federated Query attempts to connect when it creates the source, and the Console displays the reason if the request fails.

For connectors that offer **Master Credentials**, the new-source form prefers this method. Enter the source account name and password or select another method supported by the source system.

To create sources from an existing configuration, open **Import File** in **Add Source**. The JSON file can contain one object or an array of objects, each with a `name` and `type`. The Console sends creation requests in sequence, so check the status of each source if one fails.

## Refresh metadata and Reflections

In **Metadata**, you can set separate intervals for discovering datasets, fetching definitions, and expiring cached metadata. These values are the defaults for a new source created manually.

| Field | Purpose | Default |
|---|---|---|
| **Dataset Discovery** → **Fetch every** | How often to refresh the list of dataset names. | 1 hour |
| **Dataset Details** → **Fetch every** | How often to refresh schemas and detailed metadata. | 1 hour |
| **Dataset Details** → **Expire after** | How long to keep a cached dataset definition. | 3 hours |
| **Authorization** → **Expire after** | How long to cache source authorization before rechecking access. | 24 hours |

Dataset definitions must expire at or after their refresh interval. **Reflection Refresh** controls when [Reflections](../query/acceleration.md) that depend on this source refresh and expire.

## Browse and preview data

Open a source in **Connections** to browse its data. The following labels describe how the Console presents the different objects.

| Source kind | Common labels |
|---|---|
| Database | **Database**, **Schema**, **Table**, **View** |
| Lakehouse catalog | **Namespace**, **Table**, **View** |
| Object storage | **Folder**, **File**, and **Table** for formatted data |

Select a table or view to open the details panel. **Preview** queries up to 20 rows with the current session's permissions. **Schema** shows the columns. For tables, **Overview** offers **Count rows** to run `COUNT(*)` on demand. This can take time on tables backed by large files.

:::note Requirements

**Catalog** appears when Hanas Catalog is available. **Load into Lakehouse** appears on tables from compatible database sources when the Ingestion module is enabled.

:::

**Load into Lakehouse** opens the wizard and selects the source. After reading the source's table list, the wizard selects the table that matches the information from **Connections**. Verify the selected table and load goal. The wizard can discover tables and check the lakehouse from a draft. Supply missing masked credentials in the connection dialog. Runs use the saved copy.

## Format files as physical datasets

1. Open an object storage source in **Connections**.
2. Select **Format file** or **Format folder** on the relevant row.
3. Choose the data format, such as delimited text, JSON, Parquet, or Excel.
4. Review the preview and adjust the format options.
5. Select **Save**.

To return a file or folder to its unformatted state, use **Remove Format** where available. Removing the format preserves the underlying data.

## Troubleshooting

| Symptom | Resolution |
|---|---|
| **Save** is disabled | Check the name and the message beside the button. If the connector form failed to load, go back and choose the source type again. |
| **Save** reports field errors | Read the messages next to the highlighted fields, fix the values, and save again. |
| Source creation reports a connection error | Check the host, port, credentials, and network path from Federated Query to the source. |
| A new table does not appear | Check your permissions in the source system and the **Dataset Discovery** interval in **Metadata**. |
| **Preview** reports a read error | Check query permissions. For a file-based dataset, check the format and delimiter. |

## Next steps

- [Upload files](./file-upload.md)
- [SQL Studio](../query/sql-studio.md)
- [Ingest data into the lakehouse](./ingestion.md)
- [Reflection](../query/acceleration.md)
