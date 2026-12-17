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

The Pipeline module and access to **Dev Tools** determine whether **Pipelines** appears. This guide uses the Temporal engine. Enable it in Console and deploy the orchestration service with Temporal and PostgreSQL. With only the legacy engine, **Pipelines** opens a canvas associated with a dbt or Compute project. The Helm installer does not yet install the orchestration service or Temporal, so Helm installs have only the legacy engine.

Creating a Pipeline requires the editor role. Editors with **Can edit** can change, test, and publish the draft. Only the owner or an administrator can change schedules, notifications, and execution identity or delete the Pipeline. See [Sharing and notifications](../govern/sharing.md).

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

**Run now**, schedules, and backfills use the published version. Editors can choose **Run the draft** next to **Run now** to try the saved draft. Testing an individual Step uses its current settings and sample **Start** inputs. This test has no upstream results and can write real data.

| Step | Main settings |
|---|---|
| **Ingestion** | Select a flow in **Ingestion flow**. The Step runs the flow as the Pipeline owner and waits for its result. Later Steps can use `rows_written`. |
| **dbt** | Select a project, command, target, and selector. New Steps select the committed version by default. See [Run and schedule dbt](dbt-runs.md) for code version options. |
| **SQL (Hanas)** / **SQL loop** | Enter a SQL statement, or enter a query that returns a list and a statement to process each item. |
| **Python** | Select a project and configure Python code or a file. |
| **Spark** | Select a Compute project and run its pipeline or a `.py` file. Pass parameters and use outputs such as `total_rows` in later Steps. |
| **Run pipeline** | Select the child Pipeline to run. |
| **If/else condition** | Name the branches and configure conditions based on results from preceding Steps. |

:::note Requirements

**dbt** and **Python** Steps require the dbt Studio module. **Ingestion** requires the Ingestion module. Choose a flow owned by the Pipeline owner or check [direct run access](../connect/ingestion-schedules.md) if the owners differ. If **Spark** is disabled, read the reason in the menu. Adding it requires Compute and the `compute-user` role or higher. To execute the Step, the Pipeline owner needs permission to run Compute and **Can edit** access to the project. Spark Steps use the production target by default. Notebook schedules created in Compute pass widget values to the `.ipynb` file. See [Compute](compute.md).

:::

## Inputs, branches, and results

1. On **Start**, define a numeric input called `min_rows` with a default for scheduled runs.
2. Add **If/else condition** after **Ingestion**. Select the flow's `rows_written`, the `≥` operator, and **Variable to compare with** to compare it with `min_rows` from **Start**. You can also compare with a constant or an earlier Step's output.
3. Connect the branch with enough data to dbt. Put `ELSE` last for insufficient data. The first matching branch wins.
4. Use **Insert variable** in supported fields. On the **Returned result** end node, use **Add output** to name a result and select a value from an earlier Step.

In **Task graph**, each **Depends on** row specifies an earlier Step and a required outcome such as **succeeded**, **failed**, or a branch. Normally all rows must match. Where branches rejoin, the editor automatically allows unselected branches to be skipped if at least one branch succeeds and none fail.

### Work on the canvas

In **Advanced canvas**, right-click a node or arrow to open its action menu. Drag Steps into a Group to move them together. An incoming arrow connects to all Steps with no internal predecessors. An outgoing arrow starts at every Step with no internal successors. For example, two independent Steps in a Group inherit the same incoming dependency. The next Step waits for both results.

When running on the canvas, follow live node states and open the run panel to track progress. Under **Runs**, select a run and Step, then open **Output** to see the returned values.

## Retries and partial reruns

Under **Retries & timeout**, enable **Retry on failure** for temporary errors. **Max attempts (incl. the first)** counts the initial attempt. Set the wait and timeout per attempt. An **on failure** arrow leads to error handling once the Step has failed and no applicable retries remain.

**Re-run** creates a new run. Review and edit parameters before confirming. The Pipeline can reuse successful results when the configuration, dependencies, and upstream results qualify.

:::caution Current limitations

Changing parameters can still leave earlier results in place. If you change the data date, select **Rerun from here** on the first Step that must be recalculated to rerun it and its dependents. Check for duplicate writes first.

:::

## Schedules and notifications

1. Open **Tasks** and turn on **Schedule & notifications** if the side panel is hidden.
2. Under **Schedule**, choose **Add schedule** or **Edit**.
3. Choose a frequency or enter a cron expression. Set a date range and an overlap policy if needed.
4. Choose **Save**.
5. Check the time zone and upcoming run times in the summary. The Console schedule editor saves schedules with the engine's default time zone.
6. Under **Notifications**, choose **Add recipient** or **Edit** to set recipients and events. See [Sharing and notifications](../govern/sharing.md) for email, Teams, and webhook setup.

**Backfill** previews scheduled dates in a time range before you confirm the runs. The Pipeline needs a cron schedule and a published version. If **Start** has a required input, give it a default so scheduled runs can start.

**Schedule with a Pipeline** in Ingestion and dbt Studio opens **Pipelines** and leaves independent schedules intact. When switching over, set the flow to **Manual only** and pause the corresponding dbt schedule to avoid duplicate runs. [Compute](compute.md) creates a single-Step Spark Pipeline when you save a new schedule.

:::note Requirements

When Kapas is enabled and you have the relevant access, use [Pipeline Agent](../kapas/agents.md) to explain a run, review schedules, or edit a draft. Review changes before publishing.

:::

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
| A Step is skipped | Check the selected condition branch and the Step's **Depends on** rule. |

## Next steps

- [Sharing and notifications](../govern/sharing.md)
- [Ingestion schedules](../connect/ingestion-schedules.md)
- [Run and schedule dbt](dbt-runs.md)
- [Compute](compute.md)
