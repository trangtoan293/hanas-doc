---
title: Ingest data into the lakehouse (Ingestion)
sidebar_label: Ingestion
sidebar_position: 3
description: Create an ingestion flow into Iceberg tables, choose a load goal, check the source and destination, and share the flow.
---

Ingestion in **Hanas Data Platform** reads data from source systems and writes to Apache Iceberg tables. This guide shows data engineers how to create a flow in **Hanas Console** and configure how it reads and writes each table.

## Concepts

| Concept | Meaning |
|---|---|
| Ingestion flow | A configuration with a source connection, destination Iceberg catalog, namespace, engine, and table list. |
| Stream | An ingestion unit with its own settings, such as a database table, collection, Kafka topic, or REST endpoint. |
| Run | One execution of a flow. See [Schedules, checkpoints, and reruns](./ingestion-schedules.md). |

## Choose a load goal

The wizard proposes an engine based on the source and your load goal. Check the effective mode for each table, especially rows marked **Differs from default**. If a table lacks a key or cannot use the common goal, the wizard may propose a different mode.

| Source | Engine | Modes |
|---|---|---|
| PostgreSQL, MySQL, SQL Server, MongoDB | OLake | Full refresh, incremental, CDC, or CDC only, depending on the table and source configuration. |
| Oracle, S3 | OLake | Full refresh or incremental. S3 incremental loads use the file modification time. A rewritten file may be loaded again in full. |
| Kafka | OLake | Reads messages in separate runs. Writes can append or merge by key. |
| PostgreSQL, MySQL, SQL Server, Oracle | Debezium | CDC through Kafka Connect. Deletes are applied to the destination table. |
| REST API | dlt | Full refresh or incremental. Incremental loads use upsert with a key and append otherwise. |
| Kafka T24 | T24 | Reads topic changes using a mapping file for each stream. |

**Copy everything each run** reads the entire table again. **New and changed rows** uses a cursor to read new or updated data. The cursor must change when a row is updated. Cursor-based incremental loads cannot detect source deletes.

**Follow the change log (CDC)** reads the change log, including deletes. For OLake database sources, **New changes only (CDC only)** starts at the end of the log on the first run and skips existing rows. Select it in a table's settings if the table supports it.

:::note Requirements

- The deployment must enable Ingestion. The service needs access to the source, destination catalog, and storage.
- With OLake, PostgreSQL CDC needs logical WAL, a publication, and a replication slot. SQL Server needs CDC enabled on the database and table, a capture job, and a running SQL Server Agent.
- Debezium requires Kafka and Kafka Connect. The wizard offers it when the engine is available.

:::

dlt supports REST APIs only. If an existing flow reads a database with dlt, recreate it with OLake or with Debezium when the source meets CDC requirements.

### Numeric types

OLake v1.2.2 preserves supported decimal types exactly within the 38-digit limit. In Oracle, `NUMBER` without declared precision can land as `DOUBLE`. Review numeric type warnings before loading.

With Debezium, PostgreSQL `numeric` without declared precision maps to `DECIMAL(38,9)`. A declared precision above 38 is preserved as text. A value that exceeds the destination decimal precision or scale fails the run.

OLake flows with older checkpoints can continue to write decimals as `DOUBLE`. Read the check results and verify the destination type before using data that requires exact values. See the effects of **Reload all** in [Schedules, checkpoints, and reruns](./ingestion-schedules.md).

:::note Requirements

By default, the worker runs OLake as a child process. To run syncs as separate Kubernetes Jobs, enable `KUBERNETES_JOBS`, mount a shared `ReadWriteMany` work volume, and allow the worker to manage Jobs and read pods and logs. The Helm chart does not package this mode yet.

:::

## Create an ingestion flow

Use **?** on the flow list page to open the guided tour for that screen.

1. Open **Ingestion Flows** and select **New ingestion**.
2. In **Read from**, select a compatible source your account can see in **Connections**. For Kafka, REST APIs, or T24, select **Kafka / REST API / T24** to create a connection in the wizard.
3. In **Write to the lakehouse**, select an Iceberg REST Catalog or an Iceberg catalog backed by Hive Metastore from **Connections**.
4. Enter a **Namespace**, such as `bronze_payments`. Namespace and table names use lowercase letters, digits, and underscores. Each name starts with a letter and is at most 63 characters.
5. Select the load goal and tables. If you came from **Load into Lakehouse**, check the preselected table.
6. Select **Customize** to check the **Load method** and **Iceberg table** name. For incremental loads, choose a **Tracking column** that changes on each update. With OLake, set a fallback column for rows with a missing cursor if necessary.
7. Enter a **Name** and review **Preflight**. Follow **How to fix** for **Blocking** items, correct the settings, and select **Run checks**. Review **Warning** and **Not checked** items before continuing.
8. Review **Run schedule**. New flows default to **Manual only** with **Start the first run now** selected. Clear the checkbox to save without loading.
9. Select **Create ingestion** to save the flow.

The wizard uses your Federated Query session to discover tables and check the destination from an unsaved draft. If masked fields are missing, supply and save them in the connection dialog. Creating the flow saves or refreshes the copy used by runs. After a source changes, the connection owner should review that copy under **Configuration**. Check the affected flows before saving changes to a shared connection.

Destination checks verify that the catalog responds and try to read the namespace. With Hive Metastore, the warehouse must use `s3a://`. If the namespace is missing, creation and write permissions are tested in practice on the first run.

## Read REST API responses

For example, define the endpoint `accounts:/accounts` and select **Authentication**. Under **Advanced settings**, set **Records path (JSONPath)** to `data.items` for a list at that path. If `items` is an object keyed by account ID, use `data.items.*`.

If the API takes a `page` parameter starting at 1 and reports the page count at `paging.total_page`, enter the following in **Pagination (dlt paginator, JSON)**.

```json
{
   "type": "page_number",
   "base_page": 1,
   "page_param": "page",
   "total_path": "paging.total_page"
}
```

These rules apply to every endpoint on the connection during discovery and ingestion. For an integer cursor such as an epoch value, enter a number such as `0` in **First cursor value**.

:::caution Current limitations

If the rules are blank, dlt detects the response structure automatically and may read only the first page for an unfamiliar pagination scheme. Reconcile row counts after the first load. **Extra headers** stores each `Name: value` line unencrypted and rejects header names that look like credentials. Put tokens in **Authentication**.

:::

## Configure OLake tables

| Option | Effect |
|---|---|
| **Current state (merge)** | Keeps the latest version per key. In database CDC, deleted rows carry `_op_type = 'd'`. |
| **Change history (append)** | Writes one row per change. A key can have several rows, including delete events. |
| **Iceberg partitioning** | Use **Add a partition level**, then select **Partition column** and **Split by**. The picker supports `identity`, `year`, `month`, `day`, and `hour`. Configurations with `bucket[N]` or `truncate[N]` are shown as text. |
| **Data filter** | Up to two conditions joined with AND or OR. Requires **Split into columns**. |
| Column selection | Keep the required key and cursor columns. You can configure whether new source columns are loaded. |

Check the write behavior for each destination table by name. Outside full refresh, OLake defaults to merge for database tables and append for Kafka. When merging Kafka messages, check **Dedup keys**. Use **Bulk configure** under **Tables** to edit several OLake tables at once. Review the tables marked for reload before saving.

## Share and manage a flow

The owner and users with the `ingest-admin` role have **Can manage** access. To grant access to a flow, open **Share**, add a user by username or email, or a Keycloak group, select an access level, and save.

| Access | Additional actions |
|---|---|
| **Can view** | See the flow, runs, logs, watermarks, and **Activity**. |
| **Can run** | Run now, cancel runs, pause or resume the schedule. |
| **Can edit** | Change flow and table settings, clear destination data, or reload when the engine supports it. |
| **Can manage** | Change sharing and delete the flow. |

:::note Requirements

Recipients need to open Ingestion at least once to appear in suggestions. Group sharing requires the Keycloak `groups` claim. Access to connections remains with their owners and Ingestion administrators. Flow access is independent of [permission to query tables](../govern/access-control.md).

:::

Under **Configuration**, set **Failure webhook (optional)** for [failure notifications](./ingestion-schedules.md). The flow owner can use **Clone ingestion** to change the source, destination, or namespace on a copy.

### Delete a flow and its Iceberg tables

1. Review related Pipelines and cancel any running execution. Open **More actions** → **Delete**.
2. Check the table list. Deleting a flow keeps its data by default. Select **Also permanently delete the Iceberg tables and their data (and the namespace if empty)** only if you intend to permanently remove the tables and data.
3. Confirm and read the report for each table. The service keeps tables it detects another flow writing to and removes an empty namespace only if the catalog supports it.

:::caution Current limitations

The service deletes the flow before dropping tables. A catalog error can leave some tables behind after the flow is gone. Check downstream consumers before deciding to purge data.

:::

## Lineage in Hanas Catalog

:::note Requirements

The Hanas Catalog metadata runner needs access to Ingestion and the `ingest-changes-reader` client role.

:::

After a successful run, Ingestion records the tables written to the destination linked to **Connections** and their sources. Hanas Catalog periodically reads these changes to update [lineage](../govern/lineage.md). When the username is available, the flow owner is recorded as owner of the new tables in the catalog.

## Troubleshooting

| Symptom | Resolution |
|---|---|
| A source or catalog is missing from the wizard | Check that the source is visible to you in **Connections** and its type is compatible. |
| Destination checks fail | Check the URL, warehouse, credentials, and network access from Ingestion. With Hive Metastore, use a single Thrift URI without SASL or Kerberos. |
| A decimal check blocks creation | Check precision and scale at the source. If the wizard offers Debezium, check the CDC requirements before changing engines. |
| Table editing is unavailable | Console table settings apply to OLake. Debezium also fixes its table list at creation. |

## Next steps

- [Schedules, checkpoints, and reruns](./ingestion-schedules.md)
- [Iceberg tables](../query/iceberg-tables.md)
- [dbt Studio](../transform/dbt-studio.md)
- [Lineage](../govern/lineage.md)
