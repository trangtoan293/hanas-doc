---
title: "Quickstart: from a data source to an answer"
sidebar_label: Quickstart
sidebar_position: 5
description: Go from sign-in and adding a source through querying, saving a view, and accelerating it to viewing results in Analytics or asking Kapas.
---

In this Hanas Data Platform quickstart, you aggregate transactions by customer and save the SQL definition as a view. You can reuse the view to verify figures in Hanas Console.

## Requirements

- A Hanas account with permission to sign in to Console.
- Permission to add a source, or a source an administrator has already created.
- A data source with three sample tables: `customers`, `accounts`, and `transactions`.
- Permission to create a view in a workspace or folder of your own.
- Optional: the Analytics module or Kapas is part of the deployment.

The source, workspace, and table names in the example are illustrative; replace them with the names in your environment.

## Steps

### 1. Sign in

1. Open the Hanas Console address your administrator provides.
2. Sign in with your organization's SSO account.
3. Once you reach **Home**, check which menus you see; read [Get to know Hanas Console](console-tour.md) if an area you need is missing.

### 2. Add a data source

1. Open **Connections** and choose **New Source**.
2. Pick a source type, for example the relational database that holds the retail-banking data.
3. Enter the source name, endpoint, and credentials. For sources that support **Master Credentials**, use a connection account with read access to the sample tables.
4. Select **Save** to create the source.
5. Open the source and note the full paths of the three sample tables, including the schema if present.

On save, Federated Query tests the connection; if it cannot connect, the source is not created and the reason appears in the form. The list of source types depends on the deployed Federated Query. See [Direct-query data sources](../connect/data-sources.md).

### 3. Query in SQL Studio

1. Open **SQL Studio** from the **Dev Tools** group and create a new tab.
2. Paste the query below. Replace each path in `FROM` and `JOIN` with the path you noted above.

```sql
SELECT c.customer_id,
       c.full_name,
       COUNT(t.transaction_id) AS txn_count,
       SUM(t.amount)           AS total_amount
FROM   retail_src.customers c
JOIN   retail_src.accounts a     ON a.customer_id = c.customer_id
JOIN   retail_src.transactions t ON t.account_id  = a.account_id
GROUP  BY c.customer_id, c.full_name
```

3. Choose **Run** (`Ctrl/Cmd + Shift + Enter`) to submit the query, or **Preview** (`Ctrl/Cmd + Enter`) to see the first rows quickly.
4. Check the result on the **Results** tab and the job status in the bar below.

See [SQL Studio](../query/sql-studio.md).

### 4. Save the result as a view

1. In SQL Studio, choose **Save as View**.
2. Pick the destination workspace and folder, then name it, for example `customer_txn_summary`.
3. Save, then reopen the view from the data tree to check it.

A view stores the SQL definition and does not keep a separate copy of the result. See [Workspaces, folders, and views](../query/spaces-and-views.md).

### 5. Create a Reflection (optional)

If the view is slow on large data, you can create a Reflection for it.

1. Open the view and go to the dataset's Reflection settings.
2. Choose the suitable Reflection type: **Raw** or **Aggregation**.
3. Enable acceleration and watch the refresh status.

The planner uses a Reflection only when it finds a suitable plan, so compare the job profile before and after. See [Accelerate queries with Reflections](../query/acceleration.md).

### 6. View in Analytics or ask Kapas

- **Analytics**: open **Analytics**, create a BI dataset over the view, and build a chart. Select the total transaction value field when configuring the chart. See [Analytics with Superset](../bi/superset.md).
- **Kapas**: select the **AI Agent** tab on the right edge of the screen to open the AI panel, then ask something like "Which customers have the highest total transaction value?". Include the view path in the question, then compare the answer with the SQL results. See [Chat with your data using Kapas](../kapas/chat-with-data.md).

:::note Requirements

Analytics and Kapas are available only when the deployment includes the module and an administrator has configured it; Kapas also needs a valid AI model. The AI panel appears only while the **AI Features** flag is on.

:::

## Troubleshooting

| Symptom | What to check |
|---|---|
| **Save** is disabled | Check the source type, name, and validation messages in the form |
| A table cannot be browsed | Check the connecting account's permissions at the source and your privileges on the source |
| A query reports a missing table | Check the source name, schema, and context in SQL Studio |
| A view cannot be saved | Check write permission on the destination workspace or folder |
| The **AI Agent** button is missing | The deployment may not include Kapas, or an administrator turned **AI Features** off |

See [Job history and query profiles](../query/jobs.md) for the error details.

## Next

- [Key concepts](concepts.md).
- [Load data into the lakehouse](../connect/ingestion.md).
- [Explore objects](../ontology/explore.md).
- [Chat with your data using Kapas](../kapas/chat-with-data.md).
