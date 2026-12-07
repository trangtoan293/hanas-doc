---
title: Ingest data into the lakehouse (Ingestion)
sidebar_label: Ingestion
sidebar_position: 3
description: Create an ingestion flow into Iceberg tables, choose an engine, check the source and destination, and share the flow.
---

Ingestion in **Hanas Data Platform** reads data from source systems and writes to Apache Iceberg tables. This guide shows data engineers how to create a flow in **Hanas Console** and configure how it reads and writes each table.

## Concepts

| Concept | Meaning |
|---|---|
| Ingestion flow | A configuration with a source connection, destination Iceberg catalog, namespace, engine, and table list. |
| Stream | An ingestion unit with its own settings, such as a database table, collection, Kafka topic, or REST endpoint. |
| Run | One execution of a flow. See [Schedules, checkpoints, and reruns](./ingestion-schedules.md). |

## Engines and load modes

| Source | Engine | Modes |
|---|---|---|
| PostgreSQL, MySQL, SQL Server, MongoDB | OLake | Full refresh, incremental, CDC, or CDC only, depending on the table and source configuration. |
| Oracle, S3 | OLake | Full refresh or incremental. S3 incremental loads use the file modification time. A rewritten file may be loaded again in full. |
| Kafka | OLake | Reads messages in separate runs. Writes can append or merge by key. |
| PostgreSQL, MySQL, SQL Server, Oracle | Debezium | CDC through Kafka Connect. Deletes are applied to the destination table. |
| REST API | dlt | Full refresh or incremental. Incremental loads use upsert with a key and append otherwise. |
| Kafka T24 | T24 | Reads topic changes using a mapping file for each stream. |

**Full refresh** reads the entire table again. **Incremental** uses a cursor to read new or updated data. The cursor must change when a row is updated. Cursor-based incremental loads cannot detect source deletes.

**CDC** reads the change log, including deletes. For OLake database sources, **CDC only** starts at the end of the log on the first run and skips existing rows. Select it in a table's settings if the table supports it.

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

With the current Helm configuration, OLake runs in the worker pod. Running an OLake sync as a separate Kubernetes Job requires `KUBERNETES_JOBS`, worker permissions to manage Jobs and read pods and logs, and a shared `ReadWriteMany` work volume. The current Helm chart does not package this mode.

:::

## Create an ingestion flow

1. Open **Ingestion Flows** and select **New ingestion**.
2. In **Source**, select a compatible source your account can see in **Connections**. For Kafka, REST APIs, or T24, select **Kafka / REST API / T24** to create a connection in the wizard.
3. In **Destination**, select an Iceberg REST Catalog or an Iceberg catalog backed by Hive Metastore from **Connections**.
4. Enter a **Namespace**, such as `bronze_payments`. Namespace and table names use lowercase letters, digits, and underscores. Each name starts with a letter and is at most 63 characters.
5. In **Tables and load method**, choose a load goal and select the tables. If you came from **Load into Lakehouse**, verify the selected table.
6. Open **Customize** to adjust the load mode, destination name, cursor, or table options the engine offers.
7. In **Settings and checks**, enter a **Name** and review the automatic checks. Resolve blocking issues and select **Run checks** again.
8. Review **Run schedule** and **Start the first run now**. New flows default to **Manual only**; tick **Start the first run now** to load right after creating.
9. Select **Create ingestion** to save the flow.

While you browse, the wizard reads configuration through your Federated Query session. If masked information is required, enter and save it in the connection dialog. Runs use the saved copy. After a source changes in **Connections**, its owner can reopen the connection from **Configuration**, review the fields, and save it again.

Destination checks verify that the catalog responds and try to read the namespace. With Hive Metastore, the warehouse must use `s3a://`. If the namespace is missing, creation and write permissions are tested in practice on the first run.

## Configure OLake tables

| Option | Effect |
|---|---|
| **Current state (merge)** | Keeps the latest version per key. In database CDC, deleted rows carry `_op_type = 'd'`. |
| **Change history (append)** | Writes one row per change. A key can have several rows, including delete events. |
| **Iceberg partitioning** | Select a column and transform for each level. The picker supports `identity`, `year`, `month`, `day`, and `hour`. Configurations with `bucket[N]` or `truncate[N]` are shown as text. |
| **Data filter** | Up to two conditions joined with AND or OR. Requires **Split into columns**. |
| Column selection | Keep the required key and cursor columns. You can configure whether new source columns are loaded. |

Merge and append are available for modes other than full refresh. Use **Bulk configure** under **Tables** to edit several OLake tables at once. Review the tables marked for reload before saving.

## Share and manage a flow

The owner and users with the `ingest-admin` role have **Manage** access. To grant access to a flow, open **Share**, add a user by email or a Keycloak group, select an access level, and save.

| Access | Additional actions |
|---|---|
| **Can view** | See the flow, runs, logs, watermarks, and **Activity**. |
| **Can run** | Run now, cancel runs, pause or resume the schedule. |
| **Can edit** | Change flow and table settings, clear destination data, or reload when the engine supports it. |
| **Can manage** | Change sharing and delete the flow. |

:::note Requirements

Recipients need to open Ingestion at least once so the service knows their email. Group sharing requires the Keycloak `groups` claim. Access to connections remains with their owners and Ingestion administrators. Flow access is independent of [permission to query tables](../govern/access-control.md).

:::

Under **Configuration**, set **Failure webhook (optional)** to receive JSON when a run fails for good or waits more than five minutes because its lane has no worker. Use an HTTP(S) URL reachable from the service. Clear the value and save to disable the flow's webhook.

Use **Clone ingestion** to change the source, destination, engine, or namespace. Review the prefilled destination tables and schedule before creating the copy. The **Also permanently delete the Iceberg tables and their data** option is off by default and keeps the tables and their data. When it is on, the service deletes the flow first, then purges its destination tables and removes the namespace if it is empty. The Console reports any tables it could not drop or kept.

## Lineage in Hanas Catalog

:::note Requirements

Deploy Hanas Catalog and grant the metadata runner's service account the `ingest-changes-reader` client role. With the current Helm configuration, set `INGESTION_SERVICE_URL` in the catalog runner to point to the Ingestion service.

:::

After a successful run, Ingestion records a metadata refresh and lineage request for a destination linked to **Connections**. Hanas Catalog reads requests periodically and processes tables in its collection scope. See [Lineage](../govern/lineage.md) and [Metadata ingestion](../govern/metadata-ingestion.md).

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
