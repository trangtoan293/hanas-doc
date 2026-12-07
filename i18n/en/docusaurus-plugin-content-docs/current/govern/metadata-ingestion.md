---
title: Metadata ingestion
sidebar_label: Metadata ingestion
sidebar_position: 2
description: Create sources and recipes, test connections, monitor Run History, and refresh metadata on events in Hanas Catalog.
---

Hanas Data Platform administrators use metadata ingestion to bring schema, descriptions, and lineage from source systems into Hanas Catalog. [Ingestion](../connect/ingestion.md) loads data into the lakehouse and can provide the catalog with information about the tables it writes.

## Concepts

| Component | Description |
|---|---|
| Source | A configuration that collects metadata from one source system. |
| Recipe | The connection settings and collection scope for a source. |
| Execution | A run requested by a user, triggered by a schedule, or triggered by an event. |
| Secret | A sensitive value, such as a password or token, stored separately from the recipe. |
| Refresh request | A request to update metadata for tables or a dbt project associated with a run. |

The Hanas Catalog executor picks up the run, executes the connector, and indexes the collected metadata for search and dataset details.

## Requirements

:::note Requirements

The deployment must enable the Data Governance module. You need Data Governance admin access to manage sources, view **Run History**, and manage **Secrets**. See [Data access control](access-control.md).

:::

## Supported connectors

| Source type | Metadata collected |
|---|---|
| Hanas | Datasets in selected containers of the deployment's Federated Query. |
| Oracle | Metadata that the Oracle connector reads from the configured database. |
| dbt | Metadata from dbt Studio project artifacts or from artifact paths in the recipe. |
| Superset | Dashboards, charts, and datasets according to collection settings and the permissions of the run identity. |

Other source types depend on which connectors the image contains and which the deployment enables. You can still open existing Federated Query recipes for editing. For a new source for the platform's Federated Query, select Hanas.

:::note Requirements

The Superset source requires the Analytics module, a configured Superset address, and an enabled connector. Without an address, the source type disappears from the creation list and runs of that type are blocked.

:::

:::caution Current limitations

The connector list blocks Iceberg and dbt Cloud metadata connectors. You can still collect metadata for Iceberg tables managed by Federated Query through a Hanas source.

:::

## Create a source

1. Open **Data Governance** and select **Metadata ingestion**.
2. In **Metadata sources**, select **Create Source** and choose the source type.
3. In **Configure Connection**, enter the configuration. For a Hanas source, select the containers to collect.
4. If the connector supports it, select **Test Connection** and read the report.
5. In **Sync Schedule**, enable scheduling and enter a cron expression and time zone if you want recurring runs.
6. In **Finish up**, name the source and select **Save** or **Save & Run**.

This Oracle recipe uses a service name and references a Secret you have created. For an SID connection, use `database` in place of `service_name`.

```yaml
source:
  type: oracle
  config:
    host_port: "<host>:1521"
    service_name: "<service_name>"
    username: "<user>"
    password: "${ORACLE_PASSWORD}"
```

### What Test Connection reports

For a Hanas source, **Test Connection** checks sign-in through Apache Arrow Flight and executes a metadata query. The check passes when the query completes. The report distinguishes these cases.

| Result | What to check |
|---|---|
| Connection or sign-in failed | Check the address, Flight port, and session credentials. |
| Sign-in passed and the metadata query failed | Review the query error and check metadata read permissions. |
| Sign-in passed and the query timed out | Check running or queued Federated Query jobs, then retry. |

Other connectors can return different test results. For a source that selects a dbt Studio project, the test checks whether the runner can download the existing manifest.

### dbt source

When a source selects a dbt Studio project, the catalog downloads the existing artifacts first. The collection run attempts `dbt docs generate` and then downloads the manifest, catalog, and sources again. Test results use the earlier `run_results.json` if that file is available. If generation or the second download fails, the catalog records a warning and uses the fallback. The manifest is required.

:::note Requirements

Manual runs use the token of the person who selects **Run**. Scheduled and event-driven runs use a service account. The run identity needs project read access to download artifacts and permission to run dbt commands on the project to generate documentation.

:::

## Run, cancel, and roll back

| Action | Description |
|---|---|
| **Run** | Queue a manual run. |
| **Cancel** | Cancel a queued run or request that a running execution stop. |
| **Rollback** | Undo metadata changes from a finished collection run, if the run is eligible. |
| Delete source data | Delete metadata collected by a source after reviewing the scope. |

Scheduled Hanas source runs require a Federated Query service PAT. Manual runs use the caller's session. If the source is running or rolling back, wait for it to finish before requesting another run.

## Event-driven metadata refresh

After a run with eligible results, dbt Studio sends a refresh request with the project and Federated Query tables it wrote successfully. After a successful load to a destination linked to Federated Query, Ingestion records the target tables and lineage; Hanas Catalog periodically reads these changes from Ingestion.

```mermaid
flowchart LR
  DBT["dbt Studio"] -->|"Sends a refresh request"| CAT["Hanas Catalog"]
  CAT -->|"Periodically reads changes"| LOAD["Ingestion"]
  CAT -->|"Reads metadata within the approved scope"| QE["Federated Query"]
```

The catalog refreshes only tables inside the configured containers of a Hanas source. A refresh usually reads from the parent folders of the reported tables, and uses the whole source scope when there are too many folders. The catalog groups requests, limits frequency per source, and skips recently refreshed tables; an event-driven run skips stale-metadata cleanup.

If a dbt project has no corresponding metadata source, the catalog can create one when it processes an eligible request. The catalog waits for an in-progress Hanas source refresh before running the dbt source.

:::note Requirements

Enable the Hanas Catalog scheduler and configure a service PAT for event-driven Hanas collection. For dbt, the runner needs access to Hanas Catalog, and the catalog service account needs project read access in dbt Studio. For Ingestion, the catalog needs access to the Ingestion service, and the service account token needs the `ingest-changes-reader` client role. Verify your deployment configuration before relying on automatic refresh.

:::

## Run History

Open **Run History** and select an execution to review its status, timing, log, and collection report. Event-driven executions are labeled **After an ingestion/dbt run**. A refresh request waiting to be processed may have no run record yet.

## Secrets

In **Secrets**, create a value before referencing it as `${SECRET_NAME}` in a recipe. Secret names use ASCII letters, digits, and underscores. The Secrets list shows descriptive information only. Keep the encryption key when restoring the catalog so the runner can still read stored secrets.

## Limitations

:::caution Current limitations

- Recipe checks cover URL values and host fields in the connector configuration. Link-local, unspecified addresses such as `0.0.0.0`, and multicast addresses are blocked. The runner checks again after resolving secret references.
- Local file path fields must point to directories an administrator has allowed. For remote artifacts, use a URL supported by the connector, such as `https://`, `s3://`, or `gs://`.
- When creating a source or changing `platform_instance`, use up to 64 characters consisting of ASCII letters, digits, underscores, and hyphens.

:::

## Troubleshooting

| Symptom | Resolution |
|---|---|
| **Metadata ingestion** is missing | Check the Data Governance module and admin access in the current session. |
| **Test Connection** fails | Read the reported reason, then check the address, session, and relevant read permissions. |
| The Superset source is missing | Check the Analytics module, Superset address, and enabled connector list. |
| A new dataset is missing | Check the Hanas source scope, service credentials, and run report. Run the source manually if needed. |
| A refresh is missing from **Run History** | Check service connectivity, change-reader access, and scheduler status. |

## Next steps

- [Search and discover data assets](catalog.md)
- [Lineage](lineage.md)
- [Data access control](access-control.md)
