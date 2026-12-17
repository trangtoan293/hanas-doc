---
title: Run, test, and schedule dbt
sidebar_label: Run and schedule dbt
sidebar_position: 2
description: Choose a dbt command, target, and code version, inspect node results, and configure schedules in Hanas Console.
---

Hanas Data Platform records status, logs, and artifacts for dbt runs. This page shows how to inspect a run in Hanas Console and verify which code a schedule uses.

## Concepts

A target selects the execution configuration in `profiles.yml`. A selector limits the dbt resources in scope, for example by model name or tag.

| Command | Purpose |
|---|---|
| `dbt compile` | Inspect compiled SQL. |
| `dbt run` | Build selected models. |
| `dbt build` | Build resources and run tests in dependency order. |
| `dbt test` | Run declared tests. |
| `dbt seed`, `dbt snapshot` | Load seed data or update dbt snapshots. |
| `dbt source freshness` | Check freshness against the source configuration. |
| `dbt deps`, `dbt docs generate` | Install packages or generate documentation artifacts. |

## Requirements

:::note Requirements

With `dbt-editor` or higher, you need **Can run** to start or cancel a dbt run and **Can edit** to create, change, or delete schedules. **Can view** lets you read run history and results. Prepare the connection, target, and data access before running dbt. A **Compute Engine (Spark)** target requires Compute access as well.

Cron schedules run under the creator's identity. The platform Federated Query connection requires data access and a valid credential for background runs. Check the schedule card for authentication warnings.

:::

## Run and test manually

1. Open the project in **dbt Studio** and save your changes.
2. Select the target you want to test.
3. Choose a dbt command in the IDE. Use **Run** for the open model or **Build All** for the project.
4. Use a selector in **Terminal** if you need to limit the scope.
5. Open **Orchestrate** → **Runs** to check the status and individual node results.

Here are example commands for an existing model named `fct_transaction`. The plus sign before the model name includes upstream dependencies in the build.

```bash
dbt compile --target dev --select fct_transaction
dbt build --target dev --select +fct_transaction
dbt test --target dev --select fct_transaction
```

Declare tests according to the model's grain. The example assumes one row per transaction. Add relationship and periodic total checks when you need to reconcile results.

```yaml
version: 2
models:
  - name: fct_transaction
    description: One row per standardized transaction.
    columns:
      - name: transaction_id
        tests:
          - not_null
          - unique
      - name: account_id
        tests:
          - not_null
```

## Choose code for a schedule or dbt step

| **Code to run** | Code selected at run start |
|---|---|
| **Committed version (HEAD)** | The HEAD commit of the current workspace branch. Uncommitted edits are excluded. |
| **Working copy** | The saved workspace contents, including uncommitted edits. |

New schedules and dbt steps default to HEAD. The form switches to **Working copy** when the project has no commit. The runner resolves local HEAD at run start, including for targets named `prod`. To use a commit from the remote, bring it into the current workspace branch with Git before the run. **Code to run** offers the two options above. Check the run log for the commit used. The runner uses a temporary directory for HEAD and may copy `dbt_packages` or `profiles.yml` from the workspace if the commit lacks them.

:::caution Current limitations

For DuckDB, choose **Working copy** because the database file lives in the workspace. **Compute Engine (Spark)** supports HEAD and runs committed code on a dedicated driver.

:::

## Monitor and cancel runs

Under **Orchestrate** → **Runs**, filter by project, status, command, or date range. The list refreshes while runs are active. Open a run to see status in the interface language and inspect the tabs in its side panel.

| Tab | Contents |
|---|---|
| **Overview** | Run information, progress, and errors when available. |
| **Node results** | Status per node. Expand a row for details such as the relation and compiled SQL, when available. |
| **Logs** | Run logs, updated live while the run is active. |
| **run_results.json** | The results artifact if the run produced it. |

When **Runs** detects that a listed run succeeded, was cancelled, or failed, the bell shows a notification unless you are already viewing that run. Notifications appear only while the **Runs** page is open.

Select **Cancel run** while a run is active. You can enter a reason before confirming. Cancelled run details show who cancelled it and the recorded reason, when available. A failure or cancellation can leave data already written. Check successful nodes before rerunning. A Pipeline dbt step may create another run if it resends the request before recording the run ID. Check run history before retrying.

## Create a dbt schedule

1. Open **dbt Studio** → **Orchestrate** → **Schedules**, then select **New schedule**.
2. Enter a **Schedule name** and select the **Project**, **Command**, **Target environment**, and **Model selector** for the workload.
3. Choose **Code to run**. Check that the target supports the selected mode.
4. Choose **Time zone** and enter a **Cron expression**. In the default `Asia/Ho_Chi_Minh` zone, `0 9 * * *` runs daily at 09:00. Check the upcoming times, especially on older UTC schedules.
5. Enter a **Webhook URL** to receive a POST when a scheduled run ends unsuccessfully.
6. Enable **Active**, select **Create schedule**, and check the first automatic run.

If you leave the target blank, schedules and Pipeline dbt Steps prefer `prod`, then `production`. If neither exists, check the profile's default target.

A new schedule starts at the next matching cron time after the runner picks it up. **Run now** uses the saved command, selector, target, and **Code to run** under your identity. The card records this as the last run and keeps the next cron time. Check an automatic run to verify the creator's background access.

:::caution Current limitations

**Pause** and **Resume** on the card can reset the code mode. For HEAD schedules, change **Active** in **Edit schedule** and verify **Code to run** before saving.

:::

:::note Requirements

When the deployment includes the Pipeline engine, use [**Schedule with a Pipeline**](pipelines.md) to combine dbt with ingestion, SQL, or Compute on one schedule.

:::

## When dbt skips a model

`dbt run` and `dbt build` compare each node with its last successful build. For views and seeds, the runner checks the definition, including relevant configuration and macros. For tables, incremental models, and snapshots on Federated Query, it also compares input and output Iceberg snapshots. If a snapshot is unavailable, an input changes, or a dependency is rebuilt, the runner builds the node.

`dbt build` still tests unchanged models before building their dependents. **Run** on a single model in the IDE always requests a rebuild. In **Terminal**, use `--rebuild-unchanged` to bypass this optimization or `--full-refresh` for a full refresh.

## Review data quality

The Data Vault template includes `dbt_expectations` tests for row counts, formats, and allowed values. Adjust the thresholds for your tables, then run `dbt test` or `dbt build`.

1. Open **dbt Studio** → **Quality** for the latest result of each test by project and target. Enable **Include dev runs** to see `dev` when the project also uses another target.
2. Open a failing test to compare results across runs. Check the column, failure count, and message against the test SQL.
3. Correct the data or rule and rerun that test on the same target if you have the dbt editor role. Use the notification bell to open a failed run and check whether a later run resolved it.

:::note Requirements

With Hanas Catalog integration, only runs on `prod` or `production` request metadata updates. The runner reports tables built successfully on Federated Query. Tests that ran, including failures, also trigger a refresh of project assertions. Synchronization runs in the background.

:::

:::caution Current limitations

The schedule's `publish_schema` field does not publish Iceberg tables yet. Set the write destination in the model and target configuration.

:::

## Troubleshooting

| Symptom | What to check |
|---|---|
| A schedule uses older code | Compare the commit in the log with HEAD of the current workspace branch. |
| A schedule does not run or fails authentication | Check **Active**, the cron and time zone, the next run time, and the creator's credentials. |
| A run waits or is rejected under load | Check active runs and the runner or Compute concurrency limit. |

## Next steps

- [dbt Studio](dbt-studio.md).
- [Orchestrate multiple steps with a Pipeline](pipelines.md).
- [Metadata ingestion](../govern/metadata-ingestion.md).
