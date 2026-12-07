---
title: Pipelines for multi-step orchestration
sidebar_label: Pipeline
sidebar_position: 3
description: Orchestrate Ingestion, dbt, SQL, and Spark Steps, set schedules, and monitor each run in Hanas Console.
---

Pipelines in Hanas Data Platform let data engineers run multiple processing steps in dependency order from Hanas Console. For example, you can ingest transactions, build dbt models, and check the results on a single schedule.

## Concepts

A Pipeline is a directed acyclic graph (DAG). Each Step performs work, selects a branch, or returns a result. Each run records the version, execution identity, status, and Step results. The logical date identifies the data period the run represents and is useful when backfilling.

```mermaid
flowchart LR
    A["Start"] --> B["Ingestion"]
    B --> C["dbt build"]
    C --> D["SQL (Hanas)"]
    D --> E["Returned result"]
```

## Requirements

:::note Requirements

The Pipeline module and access to **Dev Tools** determine whether **Pipelines** appears. This guide uses the Temporal engine. Enable it in Console and deploy the orchestration service with Temporal and PostgreSQL. The current Helm bundle deploys the legacy engine through the dbt service. With only the legacy engine, **Pipelines** opens a canvas associated with a dbt or Compute project.

To create a Pipeline, you need the editor role. The owner or a Pipeline administrator edits the definition, schedule, notifications, and execution identity. See [Sharing and notifications](../govern/sharing.md) for permissions to view, run, or take ownership.

:::

## Create and run a Pipeline

1. In **Dev Tools** → **Pipelines**, choose **Create pipeline**.
2. Name your Pipeline and choose **Create**.
3. Open **Tasks** → **Task graph** and choose **Add task**. When you add a processing Step, Console connects it after the selected Step, or after **Start** if no Step is selected.
4. Select each Step to configure it and check **Depends on**. Use **Advanced canvas** to arrange and connect Steps directly.
5. Open **Checks** and resolve any configuration errors.
6. Choose **Save** to save the draft.
7. Choose **Publish** to make the draft available for regular runs.
8. Choose **Run now**, then open the run in **Runs** to follow the results.

**Run now**, schedules, and backfills use the published version. To try a saved draft, the owner or an administrator can choose **Run the draft** from the menu next to **Run now**. On Steps that offer **Test this task**, you can run the Step by itself with its current settings and sample **Start** inputs. The test has no results from preceding Steps and can write real data.

| Step | Main settings |
|---|---|
| **Ingestion** | Select a flow in **Ingestion flow**. The Step starts the flow and waits for its result. Later Steps can use `rows_written`. |
| **dbt** | Select a project, command, target, and selector. New Steps select the committed version by default. See [Run and schedule dbt](dbt-runs.md) for code version options. |
| **SQL (Hanas)** / **SQL loop** | Enter a SQL statement, or enter a query that returns a list and a statement to process each item. |
| **Python** | Select a project and configure Python code or a file. |
| **Spark** | Select a Compute project and run its pipeline or a `.py` file. Pass parameters and use outputs such as `total_rows` in later Steps. |
| **Run pipeline** | Select the child Pipeline to run. |
| **If/else condition** | Name the branches and configure conditions based on results from preceding Steps. |

:::note Requirements

**dbt** and **Python** Steps require the dbt Studio module. **Ingestion** requires the Ingestion module and a flow owned by the Pipeline owner. To add **Spark**, you need the Compute module and permission to run Compute. To execute the Step, the Pipeline owner needs permission to run Compute and **Can edit** access to the project. Spark Steps use the production target by default. See [Compute](compute.md).

:::

## Branches, retries, and reruns

Use **Run if** to decide how to evaluate dependencies. **All dependencies succeeded** is the default for new processing Steps. Use **None failed, at least one succeeded** to join condition branches, **All done (any outcome)** for cleanup, or **At least one failed** for error handling. A Step directly attached to an unselected condition branch is skipped. **If/else condition** takes the first matching branch. Place `ELSE` last to handle cases where no condition matches.

In **Retries & timeout**, enable **Retry on failure** for recoverable failures. **Max attempts (incl. the first)** includes the initial attempt. You can set the wait, backoff coefficient, and per-attempt timeout. The engine ends the Step on a timeout or permanent error. An **on failure** edge is evaluated only after the Step has finished with an error following the applicable attempts.

In **Runs**, open a run to inspect Step statuses, outputs, and logs by attempt. **Re-run** creates a new run and reuses successful results when the Step configuration and its dependencies qualify for reuse. **Rerun from here** forces the selected Step and downstream Steps to run again. Check that data writes can safely be repeated before retrying or backfilling.

## Schedules and notifications

1. Open **Tasks** and turn on **Schedule & notifications** if the side panel is hidden.
2. Under **Schedule & triggers**, choose **Add schedule** or **Edit**.
3. Choose a frequency or enter a cron expression. Set a date range and an overlap policy if needed.
4. Choose **Save**.
5. Check the time zone and upcoming run times in the summary. The Console schedule editor saves schedules with the engine's default time zone.
6. Under **Notifications**, choose **Add recipient** or **Edit** to set recipients and events. See [Sharing and notifications](../govern/sharing.md) for email, Teams, and webhook setup.

**Backfill** previews scheduled dates in a time range before you confirm the runs. The Pipeline needs a cron schedule and a published version. If **Start** has a required input, give it a default so scheduled runs can start.

**Schedule with a Pipeline** in the Ingestion, dbt Studio, and Compute scheduling screens opens the **Pipelines** list. Create and configure the Pipeline there. Opening the link keeps existing schedule settings. If the Pipeline takes over ingestion scheduling, set the flow to **Manual only** to avoid duplicate runs.

## Execution identity and service accounts

**Details** → **Runs as** defaults to **Pipeline owner**. Manual and scheduled runs use that identity, including when a collaborator starts the run. If the identity changes, a run in progress keeps the identity recorded at its start.

:::note Requirements

An administrator registers and tests a Keycloak client under **Pipelines** → **Service accounts**, then specifies which editors can use it. The orchestration service needs an encryption key to store the client secret. The Pipeline owner or an administrator selects an authorized account in **Runs as**. Give the account access to the dbt projects and data that its Steps need.

:::

:::caution Current limitations

Ingestion and Spark Steps require **Runs as** to be **Pipeline owner**. The engine rejects execution as a service account for both Step types.

:::

## Troubleshooting

| Symptom | Resolution |
|---|---|
| **Pipelines** opens the legacy canvas | Check that the deployment has enabled the Temporal engine and configured Console to reach its service. |
| An ingestion flow is paused or has an active run | Open the flow to resume it or check its own schedule and current run. |
| **Spark** is unavailable or a Spark Step is rejected | Check the Compute role, project access, and **Runs as** identity. |
| A scheduled run uses an earlier configuration | Check the published version in **Versions**. |
| A Step is skipped | Check the selected condition branch and the Step's **Run if** rule. |

## Next steps

- [Sharing and notifications](../govern/sharing.md)
- [Ingestion schedules](../connect/ingestion-schedules.md)
- [Run and schedule dbt](dbt-runs.md)
- [Compute](compute.md)
