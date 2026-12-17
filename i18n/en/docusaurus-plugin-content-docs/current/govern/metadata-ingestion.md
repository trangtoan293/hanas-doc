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

The Superset source needs Analytics and an enabled connector. If the deployment has no Superset address, Hanas Catalog automatically disables this source type even if the connector is allowed. You cannot create, edit or run a Superset source in that case.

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

For a dbt Studio project, the catalog downloads existing artifacts, tries `dbt docs generate` on the shared target and reloads the manifest, catalog and source information. It reads tests from the latest shared run’s `shared_run_results.json` when available. If generation or reloading fails, the catalog issues a warning and uses the fallback. The manifest is required.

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

| Source | How metadata reaches Hanas Catalog |
|---|---|
| Ingestion | After a successful load to a destination linked to Federated Query, Ingestion records tables, available schemas and lineage from source through flow to target. The catalog runner polls for changes. |
| Compute | The catalog runner periodically retrieves output tables, schemas and `expectations.yml` check results from runs using a linked catalog. |
| dbt Studio | For `prod` or `production`, the dbt runner reports the project and successfully built models, seeds and snapshots in Federated Query. A test that ran also triggers an update even if it failed. Development runs do not send this request. |

Target tables must fall within a configured Hanas source container. When Ingestion or Compute supplies the source name and columns, the catalog can create basic metadata for new tables without a Federated Query PAT. For Ingestion, the flow owner can be recorded as the new table’s technical owner.

This update preserves the schema of existing tables. Run a full Hanas source scan to refresh columns, enrich metadata or collect tables reported without column details. For a dbt project with no metadata source, the catalog can create an unscheduled source and group requests by project.

:::note Requirements

Enable the scheduler and configure a service account for the catalog runner. Reading Ingestion and Compute changes requires connectivity to each service and the respective client roles `ingest-changes-reader` and `compute-changes-reader`. The dbt runner needs access to Hanas Catalog. The catalog service account needs read access to the dbt project.

:::

### When automatic updates stop

Open **Data Governance** › **Metadata ingestion** › **Automatic updates**. If **Metadata sources** shows a warning, select **See why**. Compare the last success, latest check and error details for each service.

| Status | What to check |
|---|---|
| **Working** | Check **Update queue** and source coverage if a table is missing. |
| **Off** | Check the service address and runner service account configuration. |
| **No report** | Check whether the runner has started. For dbt, verify a shared-target run and connectivity from dbt Studio to the catalog. |
| **Failing** | Read the connection or authentication error. Check the Keycloak realm for rejected tokens and client roles for denied access. |

**Update queue** shows the request count by type and the age of the oldest request. After a request waits more than 15 minutes, check the hint on its row. Select **Refresh** after addressing the cause.

## Run History

Open **Run History** and select an execution to review its status, timing, log and report. Event-triggered executions carry the label **After an ingestion/dbt run**. Direct updates to basic table metadata do not create a separate Hanas source run.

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
| Missing dbt test result | Check the target, test status and **Automatic updates**. Skipped tests retain their last actual result. |

## Next steps

- [Search and discover data assets](catalog.md)
- [Lineage](lineage.md)
- [Data access control](access-control.md)
