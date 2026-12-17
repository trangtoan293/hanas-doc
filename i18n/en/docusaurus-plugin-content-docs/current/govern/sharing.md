---
title: Sharing and notifications
sidebar_label: Sharing and notifications
sidebar_position: 6
description: Grant access to projects, ingestion flows, and Pipelines, review failed runs, and configure notification recipients.
---

In Hanas Data Platform, you can grant access to individual items and review failed runs from Hanas Console. This page is for owners, operators, and administrators who manage access or monitor failures.

## Share projects, ingestion flows, and Pipelines

:::note Requirements

The sharing dialog is available in enabled dbt Studio, Ingestion, Compute, and Pipeline modules. Pipeline sharing and recipient settings require the Temporal engine. To change access, you need **Can manage** on the item. Module roles still cap effective access in dbt Studio and Pipelines.

:::

The levels build on each other in this order: `view`, `run`, `edit`, and `manage`. If several grants apply to the same item, the highest applicable grant takes effect within the limits of your role.

| Console level | dbt project | Ingestion flow | Pipeline | Compute project |
|---|---|---|---|---|
| **Can view** | View files, Git, docs, and run history. | View settings, runs, and logs. | View the definition, schedule, runs, and logs. | View code, runs, and results. |
| **Can run** | Run dbt commands and Python. | Run now, cancel runs, and pause the flow. | Run, cancel, rerun, and backfill. | Run files, pipelines, and notebooks with the required Compute role. |
| **Can edit** | Edit files, work with Git, and configure schedules. | Change flow settings and tables. | Edit, test, and publish the draft. | Edit files and schedules you own. |
| **Can manage** | Manage sharing and move the project to the Trash. | Manage sharing and delete the flow. | Share, take ownership, or change the owner. | Manage project sharing. |

1. Open a project in dbt Studio or Compute, a flow in **Ingestion**, or a Pipeline in **Pipelines**.
2. Choose **Share** in the header. If you can only view the access list, open **Access**.
3. Select **User** and enter a username or email address. Pick the right person from the suggestions. For a group grant, select **Group** and enter the Keycloak group name.
4. Choose an access level and select **Add**.
5. Choose **Save** to apply the grant. To change or revoke access, edit the level or choose **Remove** on its row, then save.

Ask the recipient to open the relevant module at least once before you add them to the list. Group grants match the group information in the recipient's Keycloak session.

New dbt projects default to **Can view** for **Everyone with a dbt role**. New Pipelines default to **Can run** for **Everyone with a Pipelines role**. To limit access to a team, replace the general grant with the team group in **Share**. Adding the group alone leaves everyone else's access intact.

When you share a Pipeline, the option to also grant view access to items used by its Steps is selected by default. It grants **Can view** on dbt projects and ingestion flows you manage and preserves existing grants. Ingestion flows only receive grants for named users and groups. If an item grant fails, check access on each item. The Pipeline grant may already be saved. When you revoke Pipeline access, check and remove the grants on those items separately.

## Change a Pipeline owner

Only the owner and administrators can change schedules, notifications, or **Runs as**, or delete the Pipeline. An editor with **Can manage** can choose **Take ownership** to become the owner. The owner, a manager, or an administrator can also transfer ownership to someone else.

1. Select **Change owner…** from the Pipeline menu and enter the new owner's email or username.
2. Select **Check** to verify roles and access to items used by the Pipeline. Resolve warnings before confirming with **Change owner**.
3. Review **Activity**, **Runs as**, and the notification recipients. The original creator stays on record.

Active runs keep their original identity. Subsequent runs use the new owner's permissions when **Runs as** is **Pipeline owner**. If the new owner cannot use the selected service account, the Pipeline switches back to **Pipeline owner**.

## Review failed runs

Open the **Notifications** bell to see each tracked job's latest failure in the past 24 hours. Select an entry to open its run or flow. Alongside Ingestion and Compute, the bell includes Pipelines you own (with the Temporal Pipeline engine) and dbt runs you started, scheduled, or own through a project. Administrators can widen the dbt scope. Interactive commands such as `compile` and `parse` are excluded from this failure list.

**Home** uses the same data and shows only unresolved failures. If a failure disappears from **Home**, check the bell for a recovery time.

When the same job succeeds after a failure, the failure entry stays in the window with a recovery time based on the data available to Console. Opening the bell marks the entries currently shown as seen in this browser. Use the run history for a fuller record.

## Set Pipeline recipients

:::note Requirements

The orchestration service must have notification delivery enabled. Email uses the system SMTP server. A Pipeline administrator creates shared Teams and webhook destinations. The Pipeline owner or an administrator sets recipients and events for each Pipeline.

:::

A new Pipeline subscribes the owner to **Failure** when the owner has a valid email address. Existing Pipelines can show a warning if nobody receives failure alerts. Taking ownership replaces the old owner's address in the recipient list if both email addresses are present and the new address has no subscription. Check the list after a change of ownership.

1. Open a Pipeline. In **Tasks**, select **Schedule & notifications** if the side panel is hidden.
2. Under **Notifications**, choose **Add recipient** or **Edit**.
3. Choose **Email** to enter an address or **Destination** to select an existing destination.
4. Select the events to receive. Use **Failure** when the run ends with an error, and **Retries exhausted** when a Step uses up its attempts, even if the Pipeline continues along a failure path. You can also select **Long-running**, **Missed schedule**, **Deadline missed**, or **Success**. For **Long-running**, enter a duration threshold in minutes.
5. Choose **Save**.
6. Check **Recent deliveries** in the notifications dialog for delivery statuses and recent errors.

### Create a Teams or webhook destination

1. As an administrator, open **Pipelines** → **Notification destinations**.
2. Choose **Add destination**.
3. Give the destination a recognizable name.
4. Select **Microsoft Teams** for an Adaptive Card or **Webhook (JSON)** for an event in JSON format.
5. Enter a **Webhook URL** that points to a public host reachable from the orchestration service.
6. Choose **Save**.
7. Choose **Send test** to check that the destination receives the notification.

The orchestration service encrypts URLs at rest when the administrator has configured its encryption key. Without a key, the service stores URLs in plaintext. After saving, Console only shows host information. When editing a destination, leave the URL blank to keep the saved address. This storage behavior applies to Pipeline notification destinations.

## Troubleshooting

| Symptom | Resolution |
|---|---|
| **Add** cannot find the recipient | Verify the username or email and ask the recipient to open the relevant module once. |
| A recipient can open an item but cannot perform an action | Check their access level and module role. |
| Email or webhook notification is missing | Check the event, recipient, and **Recent deliveries**. Ask an administrator to check SMTP or use **Send test** for a webhook destination. |

## Next steps

- [Orchestrate multiple steps with Pipeline](../transform/pipelines.md)
- [Run and schedule dbt](../transform/dbt-runs.md)
- [Ingestion schedules](../connect/ingestion-schedules.md)
- [Compute](../transform/compute.md)
