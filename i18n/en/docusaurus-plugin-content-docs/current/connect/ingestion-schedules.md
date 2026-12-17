---
title: Schedules, checkpoints, and reruns
sidebar_label: Schedules and reruns
sidebar_position: 4
description: Schedule an ingestion flow, read per-table watermarks, inspect logs, and choose how to recover from a failure.
---

This guide explains how to operate ingestion flows in **Hanas Data Platform** from **Ingestion Flows** in **Hanas Console**. You can set schedules, check progress by table, and choose how to rerun a flow after an error.

## Schedules

When you create a flow or edit **Run schedule** under **Configuration**, choose a schedule that matches how often the source updates.

| Schedule | How to set it |
|---|---|
| **Manual only** | The default for new flows. No scheduled runs are created. Select **Run now**, or leave **Start the first run now** selected at creation to load once. |
| **Every 5 minutes**, **Every 15 minutes** | Runs at fixed times within each hour. |
| **Every hour** | Select the minute within each hour. |
| **Daily** | Select the hour and minute. |
| **Custom cron (advanced)** | Enter a five- or six-field cron expression. With six fields, the first field is seconds. |

Schedules use the Ingestion service timezone, which defaults to `Asia/Ho_Chi_Minh`. For example, `15 8 * * *` schedules a run at 08:15 every day in that timezone. If the previous run is queued, running, or cancelling when the schedule is due, the service skips that occurrence and calculates the next one.

:::note Requirements

You need **Can edit** to change the schedule and **Can run** to run manually, pause, or resume. **Schedule with a Pipeline** requires the Pipelines module, an orchestration engine that supports Ingestion tasks, and access to **Pipelines**.

:::

**Schedule with a Pipeline** opens **Pipelines**, where you can run Ingestion before dbt and a check under one schedule. The link leaves the flow's own schedule in place. The Ingestion task runs under the Pipeline owner's identity. The owner must own the flow or have **Can run** directly through a user grant. Group grants and the Pipeline owner's administrator role are unavailable on this execution path.

Compare the schedule's time zone with **Next run** on the flow page. Console shows the next run in your local time. Under **Ingestion Flows**, **Also run by** lists Pipelines configured to run the flow. When moving scheduling to a Pipeline, select **Manual only** to avoid duplicate loads. **Pause** also blocks the Ingestion Step.

If the Pipeline and flow owners differ, Console warns you when you select the flow. Verify direct grants and test before enabling the schedule. Under **Runs**, select the Pipeline name in the trigger column to open the corresponding orchestration run.

## Checkpoints and watermarks

- A **checkpoint** stores the engine's read state, such as a cursor or a position in the change log. The service keeps the 10 most recent versions per flow. The next run uses the latest successful checkpoint when the load mode resumes from a saved position.
- **Complete up to** under **Tables** shows a watermark for each stream. It uses the start time of the most recent successful run that processed the stream. It is independent of the highest cursor value or timestamps in the data.
- A failed run leaves the checkpoint unchanged. Data committed to the destination may still exist. If a run fails partway through, inspect the destination before retrying.
- A successful **Clear destination** resets the read position and removes the watermark for the affected tables.

## Rerun and reload

| Action | Effect |
|---|---|
| **Run now** | Queues a run. The action is disabled while the flow is paused or a run is already active. |
| **Pause** | Stops scheduling and cancels a queued run. A run that has already started receives no cancellation request from this action. |
| **Turn schedule back on** | Resumes a paused flow or a flow in an error state and resets its consecutive failure count to zero. |
| **Cancel** | Cancels a queued run or requests a stop for a running one. Committed data remains. If the log shows the engine was failing, the run may keep its failed status and error. |
| **Reload all** | Reloads from an initial read state. OLake clears destination tables before reading again in the configured mode. |
| **Clear destination** | For OLake, clears the selected tables and resets their read position. This action loads no new rows. The next load processes those tables from their initial state. |
| **Add tables** | Adds tables for the next run to process with the new settings. Other tables resume from the checkpoint where the load mode supports this. |

:::caution Current limitations

The Console disables **Reload all** for Debezium and T24. For Kafka, **Clear destination** affects every table in the flow because topics share a consumer group. A Kafka reload can read only messages still within retention.

:::

With OLake, some edits, such as changing a cursor, key, or partitioning, mark the table to be cleared and reloaded. Review the affected tables before saving.

To clear selected OLake tables, open **Tables**, select the tables, and choose **Clear destination**. To clear all enabled tables, choose **More actions** → **Clear destination**. Review the list before confirming. Wait for completion and check the watermarks before selecting **Run now**. The flow must be unpaused with no active run.

## Monitor the queue, logs, and activity

The service assigns runs to two lanes with separate worker pools. **Table copy** uses the batch lane. **Change log (CDC)** uses the stream lane once the tables have watermarks. First runs, runs with new or reset tables, **Reload all**, and **Clear destination** use the batch lane. CDC and Kafka read in individual runs. While a flow is paused, monitor WAL, binlog, or topic retention for unread changes that could be lost.

Under **Runs**, check the trigger, status, duration, and rows written. For change-log flows, **Changes only** and **Full load** reflect the run's lane. Open **View log** for row counts by table and statistics where the engine provides them. You can search the log, filter **Errors** or **Warnings**, and select **Go to first error**. **Activity** records flow actions and the actor when that information is available.

The log viewer uses your browser's time zone. The original log uses UTC. To reconcile **Activity** with the log, compare timestamps, actors, and actions such as schedule changes or reload requests.

**Download full log** downloads the log still available. By default, run history is pruned after 14 days, or after 1 day for successful runs that wrote no rows. The most recent run and runs referenced by checkpoints may be kept longer. Full logs have a separate 30-day retention period and can be deleted earlier with run history. If only the log tail remains, the download contains up to the last 200 lines.

## Distinguish failures, waits, and retries

In **Ingestion Flows**, filter by **Needs attention** to find repeated failures or failures in the last 24 hours with no subsequent success. Check **Status** and the failure count on the details page even when the schedule is on.

- For an automatic retry, review the attempt number, previous error, and next retry time. Wait for that time before intervening.
- If no worker is available, check the lane named in the message. The run stays queued until a worker serves that lane.
- After the last attempt fails, check the cause before rerunning.

:::note Requirements

With **Can edit**, open **Configuration** and enter an HTTP(S) URL without an embedded username or password in **Failure webhook (optional)**. The service must be able to reach the URL. It sends JSON when a failure is final or a run waits over five minutes because no worker serves its lane. The missing-worker alert fires once per run. Clear the URL and save to disable the flow's webhook. A configured service-wide webhook remains active.

:::

## Troubleshooting

Open **View log** for the failed run. If **Root cause** is available, compare the summary with the lines immediately before the error. After fixing the cause, select **Run now** to try once. Use **Turn schedule back on** if failures stopped scheduling.

| Symptom | Resolution |
|---|---|
| A run shows a retry time | For eligible failures, the service defaults to three attempts, including the first. The wait starts at one minute and then doubles. Recognized permanent configuration errors, failed clears, and cancellations do not retry. |
| The flow reports consecutive failures | After five consecutive failures processed by the worker, the service stops scheduling. Check the error before running again or resuming the schedule. |
| No worker serves the lane | Ask an administrator to check `WORKER_THREADS` or `WORKER_STREAM_THREADS` for that lane. If a run waits more than five minutes because its lane is unserved, the service sends an alert when a webhook is configured. |
| A worker stops responding | Check the pod and service logs. A run with a missing heartbeat is marked failed after the lease expires and the service detects it. The next run can use the saved checkpoint. |
| An access, connection, or CDC error occurs | Check network access, connection details, and source requirements. The connection owner can update the configuration under **Configuration**. |
| Kafka reports `consumer_group_id mismatch` | Check retention before using **Reload all**, which clears the destination tables. |

## Next steps

- [Ingest data into the lakehouse](./ingestion.md)
- [Pipelines](../transform/pipelines.md)
- [Troubleshooting](../operate/troubleshooting.md)
