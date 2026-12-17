---
title: Maintain Iceberg tables with Table Maintenance
sidebar_label: Table Maintenance
sidebar_position: 4
description: Find small files, schedule compaction and snapshot cleanup, investigate runs, and roll back Iceberg tables.
---

Use Table Maintenance in Hanas Data Platform to find Iceberg tables that need attention and schedule work. Frequent writes can leave queries opening many small files. Older snapshots retain data for historical queries. Failed writes can also leave orphan files that no snapshot references.

:::note Conditions

Hanas Console needs the `maintenance` module and the [maintenance service](../operate/install.md). An administrator with the `maintenance-admin` realm role opens **Table maintenance** › **Settings** › **Catalogs** › **Add catalog**. Select a lakehouse from **Connections** using an Iceberg catalog over **REST catalog** or **Hive Metastore**. Check that the service can reach the addresses and re-enter masked credentials. Registering a new catalog leaves maintenance off for individual tables.

:::

## Who can change a schedule

The service uses your Federated Query session to determine visibility. The `maintenance-viewer` role grants read access across catalogs. To edit a schedule, turn maintenance off or cancel compaction, you need `ALTER` on the table or the `maintenance-admin` role.

The list checks namespace permissions. Opening and saving a table checks the table itself. If you only have read access, contact the table owner or an administrator. **Changed by** identifies the last editor. Turning on maintenance first does not confer ownership.

:::caution Current limitations

When Federated Query runs without access control and omits the permissions list, every user can change maintenance for any table Federated Query shows them.

:::

## Find tables that need attention

1. Open **Data Integration** › **Table maintenance** › **Tables**. Select **Needs attention** or an issue category to filter across the lakehouse.
2. Select a catalog and **Namespace** to read the table list directly, including newly created tables. The lakehouse view uses a background scan that runs every 30 minutes by default.
3. Select a table name or **Open details** to open the details panel over the list. Review the last write, schedule, **Files**, **Snapshots** and **Schema**. File sizes may be unavailable if the writer omitted them.

| Signal | What to check |
|---|---|
| **Small files** | Compare the average size with the target before compacting. |
| **Delete-file debt** | Check the delete file count and consider a **Deep** run. |
| **Snapshot build-up** | Compare the oldest snapshot with your historical query requirements. |
| **Failed runs** | Open the failed run and read the cause before changing the schedule. |
| **Unreadable** | Check the original error, metadata file and object storage permissions. Other tables in the namespace remain visible. |

With **Data Governance**, you can also check maintenance status on the matching dataset page. Select **Open in Table maintenance** to open the table.

## Schedule compaction and snapshot cleanup

In the panel, choose **Turn on maintenance** or **Configure** for an enabled table. The two operations below work independently. To apply settings to several editable tables, select them and choose **Configure in bulk**.

### Compact files

Enable **Compaction** and set **Target file size** between 16 and 2048 MB. Each level has its own schedule with a minimum interval of 30 minutes between occurrences of that schedule.

| Level | Work | Suggested schedule when enabling |
|---|---|---|
| **Quick** | Merge newly written small files. | Hourly |
| **Deep** | Merge files and apply delete files. | Daily at 02:00 |
| **Full rewrite** | Rewrite the entire table toward the target size. | **Never** |

Use a single compaction service per table. If the ingestion engine marks a table as already managed, you can still schedule snapshot cleanup.

### Clean up snapshots and orphan files

1. Enable **Snapshot cleanup**. The suggested **Cleanup schedule** runs nightly at 03:00. Cleanup runs must be at least 60 minutes apart.
2. Follow the catalog policy or choose **Specific to this table**. For example, keeping 7 days and at least 30 snapshots protects the latest 30 even when they are older than 7 days. The lowest allowed count is 10.
3. Select **Also remove orphan files** only if you want to remove files older than 2 days that no snapshot references. This option defaults to off. Saving with **Snapshot cleanup** off also disables orphan removal.
4. For custom schedules, enter a five-field cron expression. Schedules run in the maintenance service time zone, Asia/Ho_Chi_Minh by default. Check the **Next runs** preview before confirming with **Turn on maintenance** or **Save changes**.

Under **Settings** › **Retention policy**, administrators can review how many tables inherit a policy before saving changes. Tables with overrides keep their own values. Inheritance requires an existing catalog policy.

:::caution Current limitations

Expired snapshots are unavailable for time travel and rollback. Check reconciliation and recovery requirements before shortening retention. The maintenance service currently supports Iceberg format v1 and v2.

:::

## Inspect run history, logs and resources

The lakehouse **Runs** tab shows each table’s latest run of each type. Filter by table name, **Failed**, **Running**, **Compaction** or **Snapshot cleanup**. Select **Show skipped runs** while viewing all statuses. Compaction can skip a table with no new snapshot since its previous optimization.

Open **Runs** in the table panel for its full history. Select a run to compare file counts before and after, inspect failed tasks and open **Logs**. Choose the driver or task and use **Download log** when available. Skipped runs have no logs. Users with edit access can choose **Cancel run** for a running compaction.

Use **Activity** to see who changed what and when. **Change history** in the panel limits the history to the open table.

If runs are waiting, open **Settings** › **Optimizers** as a maintenance administrator or global viewer. Check the group serving the catalog, CPU, memory and heartbeat. Administrators can add optimizers to groups managed by the service. For external optimizers, adjust resources where they run.

## Roll back to an earlier snapshot

Only `maintenance-admin` can roll back. Coordinate with writers because all commits after the target snapshot will disappear from the current table state.

1. Under **Snapshots**, choose an earlier snapshot in the history of the `main` branch.
2. Open its actions menu, select **Roll back to this snapshot** and verify the timestamp.
3. Choose **Roll back**. If the current snapshot has changed, reload the table and review new writes before retrying.

Verify the data and check **Activity**. This operation cannot roll forward to the displaced commits. Cleanup may expire those snapshots later.

## Next

- [Iceberg tables and time travel](iceberg-tables.md)
- [Data access control](../govern/access-control.md)
- [Platform health](../operate/health-checks.md)
