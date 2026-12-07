---
title: Compute — Spark, notebooks, and streaming
sidebar_label: Compute
sidebar_position: 4
description: Develop on Apache Spark, run notebooks, declarative pipelines, and streaming jobs, and monitor results and resource usage in Hanas Console.
---

**Compute Engine** in Hanas Data Platform is a separate service that runs Apache Spark on Kubernetes. This page guides data engineers through developing code in Hanas Console, testing it on Spark, and running scheduled or continuous workloads.

## Concepts

| Workload | Where it runs |
|---|---|
| Notebook cells, **Run selection**, or table previews | Your Spark session in the project. |
| Declarative pipelines or PySpark files in development | Your Spark session or a dedicated driver, according to the workspace selection. |
| Tests, production runs, checkpoint resets, schedules, or Spark steps in a Pipeline | A dedicated driver for the run. |
| Streaming jobs | A dedicated driver that runs continuously with its own code versions and checkpoints. |

A project holds Python, SQL, notebooks, configuration, and libraries. In a declarative pipeline, dataset dependencies determine the execution order.

```mermaid
flowchart LR
    A["Hanas Console"] --> B["Compute service"]
    B --> C["Spark Operator"]
    C --> D["Spark driver"]
    D --> E["Spark executor"]
    D --> F["Iceberg catalog"]
```

## Requirements

:::note Requirements

An administrator enables the Compute module in the Helm deployment. It requires the dbt runner, Spark Operator, a Spark image, and a Compute image. The chart's admission policy requires Kubernetes 1.30 or later when enabled. Reading or writing Iceberg tables requires a catalog and access to its storage.

To run Spark, you need `dbt-editor` and `compute-user` or their respective higher roles, and **Can run** access to the project. The `compute-admin` role controls Compute settings and project resource sizes. A streaming job needs a durable `s3a://` checkpoint root before it can start. An administrator sets it under **Compute settings** → **Spark** → **Stream checkpoints (s3a://)** or in the deployment configuration.

:::

## Create a project and run Spark

1. Open **Compute Engine** → **Projects**, then select **New project**.
2. Select **Pipeline template** to start from a template or **Git repository** to clone code. For private repositories, provide HTTPS or SSH credentials.
3. Enter the **Project name**, then select **Create project**.
4. Open `README.md` if you used the template. Put pipeline code in `transformations/`, exploratory code in `explorations/`, and tests in `tests/`.
5. Select **Run pipeline** or open a standalone PySpark file and select **Run file**. Use the catalog panel to check the table and namespace before writing data.

The landing page has **Projects** and **Runs**. Users with the roles required to run Compute also see **Streaming jobs** and **Spark sessions**. **Cluster and limits** shows cluster information and resource limits. Use **?** to replay the current screen's tour or **User guide** on the landing page for task-based guidance.

| Run option | Result |
|---|---|
| **Run pipeline** | Updates the pipeline in the development namespace. |
| **Run with full table refresh** | Requests recomputation from scratch, subject to full refresh settings. |
| **Run with different settings** | Sets parameters or requests a full refresh or production target for this run. |
| **Refresh selected datasets** | Limits the update to the selected datasets. |
| **Dry run** | Checks code and dependencies without reading or writing data. |
| **Run tests** | Runs pytest in `tests/`, with a separate namespace for tables written by tests. |
| **Run in production** | Writes to the production namespace. Compute requires project management access and confirmation. |

When writes follow the default namespace, the project adds the `__dev` suffix for development. Code that explicitly specifies a catalog and namespace accesses the table by that name. A project runs one pipeline update at a time.

### Spark sessions and the resource queue

In the Spark picker, **A new driver for each run** starts a dedicated driver. **My Spark session** reuses your session for eligible development runs. This is the **Fast start** workflow. The workspace can start the driver early when you select the session or are about to run. The browser saves the choice per project. The administrator controls when an idle session stops.

When the cluster quota has insufficient room, a run that needs a new driver can enter **Waiting for room**. The queue prioritizes schedules and Pipelines, followed by interactive runs and table maintenance. Use **Stop** to cancel a waiting run you started. A run larger than the total quota is rejected immediately. If the wait expires, the run ends and the detail page shows why.

### Results, logs, and Spark UI

Open **Runs** and select a run to see its detail page, including who started it, errors, tables written, data quality, and execution details. In the workspace, **Issues** links to source lines when line information is available. **Output** filters logs by level and source. Select **Driver** or **Executor** and download logs if the administrator allows it.

**Run again** uses the project's current code and the recorded run type, file, parameters, and target. For eligible failed pipelines, **Refresh failed tables** limits the rerun to failed tables. **Spark UI** opens the interface for the running driver, including the session driver for a run on a Spark session. After the driver stops, Spark history depends on the Spark History Server configuration.

## Notebooks

1. Open or create an `.ipynb` file in **Files**.
2. Select **Connect** to open your Spark session. The notebook provides a `spark` object.
3. Use **Shift+Enter** to run a cell and advance or **Ctrl+Enter** to run it in place. **Run all** stops at the first failed cell.
4. Open **Variables** to inspect the kernel's variables. Use `display(df)` to view a DataFrame as a table or chart.
5. Select **Clear state** to reset the notebook's kernel. Use **Stop** to close the whole Spark session and free its resources.

Notebooks in one session have separate Python kernels and share Spark resources. **Run the notebook as a job…** runs the saved notebook on a dedicated driver, with the widget values you choose.

Tab avatars show who has the same file open. Text files support simultaneous character-level edits. A notebook reports a conflict when a newer save exists on the server and offers **Load theirs**, **Keep mine**, or **Save as copy**. **Version history** retains up to 100 versions per file and combines consecutive saves within five minutes from the same person and browser tab. For large notebooks, history may omit outputs or skip an oversized save.

## Declarative pipelines and data quality

Define datasets with `@dp.materialized_view`, `@dp.table`, or a SQL file in the transformation folder. In Python, the function name becomes the dataset name. A reference such as `spark.table("dataset")` identifies a dependency.

Open the dataset details and select **Add check** if you have edit access. Compute saves the condition in `expectations.yml`. You can also edit the file directly, for example to check `account_id` in the `daily_balance` dataset.

```yaml
daily_balance:
  account_id_present:
    expect: account_id IS NOT NULL
    on_fail: fail
```

| `on_fail` | What happens when a check finds violations |
|---|---|
| `warn` | Records a warning and keeps the written results. |
| `fail` | Fails the run and attempts to restore the Iceberg tables it updated or drop the new tables it created. |
| `drop` | For supported conditions on Python datasets, removes invalid rows before writing and saves them in `<dataset>__dropped`. A `unique` check only warns in this mode. |

:::caution Current limitations

Rollback happens after the write, one table at a time. Streaming tables keep their data because the checkpoint has advanced. Views, non-Iceberg tables, or tables that cannot be restored may retain the results. Check **Data quality** to see what was restored, what was retained, and which operations failed.

:::

In a partial refresh, a violation in a table which Compute can establish was untouched only produces a warning. An error evaluating a `fail` check, such as an invalid column name, still fails the run.

## Streaming jobs

Use a streaming job for continuous Structured Streaming. Use a streaming table in a pipeline to process batches of new data and then stop. A notebook stream is useful for experimentation and stops when its Spark session stops.

1. Open **Streaming jobs** and select **New streaming job**.
2. Enter a name and check **Writes to**. New jobs default to **Development tables**, with a `__dev` suffix on the destination namespace.
3. Choose job-specific code from a Python or SQL template, or point to a file in a project. The CDC template is available for Python.
4. Check the catalog and namespace. Set the restart policy and alert thresholds as needed.
5. Select **Create**, open the job, and select **Start**. A confirmation appears when the start switches the job to production writes.
6. Open **Overview** to monitor each query's progress, such as processing rate, batch duration, and offset lag when the source reports it.

In **Code & versions**, **Save version** saves a copy of the code separately from the draft. Select **Restart** to use the new code, or **Run this version** to run a saved version with the current checkpoint. Configure a webhook in **Settings** to receive alerts about stalls, lag, or batch duration based on the thresholds.

A failed job can restart from its checkpoint under the restart policy. Incompatible state can stop the job immediately. With the job stopped, **Reset checkpoint** creates a new checkpoint. Where the source resumes depends on its configuration, so the destination may receive duplicates. Stop a job before deleting it. The destination tables remain, and the delete dialog offers to remove checkpoint data. A start request is rejected when all streaming slots are in use.

## dbt, schedules, and administration

:::note Requirements

To run dbt on Spark, a dbt administrator attaches a **Compute Engine (Spark)** connection to the project or target. Orchestrating Spark with other steps on one schedule requires the Pipeline module.

:::

Commands such as `dbt build` run in a dedicated Spark driver. **Compile**, **Preview**, queries, **Explain query plan**, and docs generation wait for the caller's Spark session. The `prod` and `production` targets use the main namespace. Other targets use a namespace with the `__dev` suffix. See [dbt Studio](dbt-studio.md) to configure connections and targets.

**Schedule** creates a Pipeline with a Spark step that runs a declarative pipeline or file in production. Check the time zone and next runs in the dialog. The Spark step runs under the Pipeline owner's identity. In the Compute dialog, the schedule owner or a `dbt-admin` can change, pause, or delete it. Open the Pipeline to edit a schedule with multiple Spark steps for the same project.

**Usage** gives Compute administrators a cluster-wide view and project managers a view of their projects. It calculates core-hours and GiB-hours from requested resources and run duration, with a CSV export. When rates are configured, the report adds estimated costs.

| **Compute settings** tab | Settings |
|---|---|
| **Limits** | Quota, concurrent runs, queue and idle timeouts, streaming job capacity, and alert thresholds. |
| **Network & packages** | Network access, mirrors, log downloads, and project exports. |
| **Spark** | Image, timeout, checkpoint root, and Spark properties. |
| **Catalogs** | Lakehouse connections, saved per catalog. |
| **Logs & maintenance** | Log retention, table history, and maintenance windows. |
| **Cost & usage** | Rates used for cost estimates. |

:::caution Current limitations

Even a `compute-admin` cannot change protected Spark keys, including Kubernetes wiring, driver and executor sizes, classpath, catalogs, S3, and credential-related keys. Additional settings accept valid `spark.*` keys and reject values with `${...}` or `$(...)`. At project level, **Environment** accepts only the permitted tuning keys.

:::

## Share and delete a project

Use **Share** to grant **Can view**, **Can run**, **Can edit**, or **Can manage**. The recipient's roles still limit what they can do. The project owner and Compute administrators have management access.

To remove a project, a user with **Can manage** and a dbt role that permits editing selects **Delete project…** from the project card menu. Compute stops active runs and sessions before removal. Lakehouse tables remain. If a streaming job is running the project's code, stop that job first.

## Troubleshooting

| Symptom | What to check |
|---|---|
| Compute is missing or a run is unavailable | Check the module, dbt role, Compute role, and project access. |
| A run waits for a long time | Check the queue, quota, and Kubernetes node messages in the run details. |
| A streaming job cannot start | Check the checkpoint root and available streaming slots. |
| Logs or **Spark UI** are missing | Check your Compute role. The live Spark interface needs an active driver. |
| An error follows package installation | Check package logs in **Output** and package mirrors in **Network & packages**. |

:::caution Current limitations

Spark accesses the lakehouse using the configured catalog identity. Federated Query row access and masking do not apply when Spark reads files directly. A Spark step in a Pipeline currently needs a user identity.

:::

## Next steps

- [Orchestrate multiple steps with a Pipeline](pipelines.md).
- [Run, test, and schedule dbt](dbt-runs.md).
- [Data access control](../govern/access-control.md).
- [Iceberg tables](../query/iceberg-tables.md).
