---
title: Ask questions about data in natural language
sidebar_label: Data Q&A
sidebar_position: 1
description: How to ask about figures, KPIs, and SQL with Kapas in the AI panel, the processing flow behind it, how to read results, and how to paste images.
---

In Hanas Data Platform, you can ask Hanas Analyst about figures or have SQL Agent check a query. This guide shows you how to choose a workspace and verify the results.

## Concepts

- **AI panel**: the chat frame on the right edge of Console, opened with the **AI Agent** tab. The panel switches agent to match the screen and keeps the conversation history.
- **Hanas Analyst**: the agent that answers data questions. It finds suitable tables and columns, calls a query or metric, and answers in Vietnamese.
- **Metric**: an indicator declared and published in the Ontology. When a suitable metric exists, Kapas builds SQL from the metric definition instead of letting the model write the formula itself.
- **SQL Agent**: the agent that helps write, fix, explain, and check SQL, used automatically while you are in **SQL Studio**.

## Requirements

- A Hanas account that signs in through Keycloak (SSO).
- The deployment includes the `agent` module and the **AI Features** flag is on.
- Data read permission in Federated Query. Kapas queries with your permissions; see [Safety](safety.md).
- For metric-based questions: a published Ontology workspace with relevant metrics.

## Choose the chat workspace

Check the agent name in the panel header and **Ontology** below it. Hanas Analyst automatically selects the only published workspace. If several are available, check the current selection or use **Choose an ontology** before sending. Kapas scopes ontology reads to that workspace even if your message mentions another project.

SQL Agent and Dashboard Agent also offer **No ontology**. Adding, removing or changing a workspace after the first message starts a new chat. In the IDE, Ontology Assistant uses the open workspace. Switching workspaces also changes the IDE chat history.

## Steps

1. Sign in to Hanas Console with SSO, then select the **AI Agent** tab on the right edge of the screen.
2. The panel opens with the agent for the current screen. To start a new conversation, choose **New chat**; history is under **Chat history**.
3. Enter your question. State the indicator, what to group by (grain), and the **as-of date** if you want a balance at a point in time.
4. Follow the streaming response. Tool call steps appear directly in the chat panel; select one to see its details.
5. Read the answer, which includes source tables, filters, units, and notes. Open the citation to check the original query.
6. Use **Stop** to end a running turn. The agent stops at a safe boundary; some tools already called may still finish.

If you close the panel while the agent is responding, Hanas Console notifies you when the turn finishes. Open the notification to return to the panel.

## Processing flow

For a question such as "Total outstanding loans by region as of date X", the agent follows this sequence. This illustrates the flow and is not a real result.

1. Clarify the indicator, grain, and as-of date if you did not state them.
2. Look for a metric in the Ontology.
3. If a suitable metric exists, run it with the as-of date, grouping, and filters; the SQL is built from the metric definition.
4. If there is no metric, find the real table path, read the schema, write SQL, and run a read-only query.
5. Return the figures with the source table, snapshot, filters, and data notes.

```mermaid
sequenceDiagram
  participant U as User
  participant A as Kapas agent
  participant O as Ontology
  participant Q as Federated Query
  U->>A: KPI, group by, as-of date
  A->>O: Find metric and definition
  O-->>A: Metric, source, relationships
  A->>Q: Run SQL with the user's permissions
  Q-->>A: Result and job ID
  A-->>U: Figures, source, citations
```

The metric compiler rejects or warns when the as-of date is missing, a metric name is duplicated, or there are multiple join paths. When the latest snapshot is older than the date you requested, the result includes a warning.

## Tips for asking questions

| Do | Avoid |
|---|---|
| "Total outstanding loans by branch as of 30/06" | "How much is outstanding?" |
| State the unit, filters, and period to view | Letting the agent guess code values (for example, status codes) |
| Ask follow-ups in the same session to narrow down | Pasting several unrelated questions into one message |

Hanas Analyst is instructed to distinguish period figures from balances at a point in time, and not to translate code values on its own. This is guidance for the model, not a hard constraint; verify sensitive business indicators.

## Pasting images into a question

You can paste an image straight into the AI panel's input, for example a screenshot of figures to compare against or of an error message.

1. Copy the image to the clipboard, then paste it into the chat box.
2. Review the preview. Each message accepts up to four images. Remove any unwanted or sensitive images before sending.
3. Send it with your question as usual.

Images are scaled down before sending to fit the model's limits. If an upload fails, the panel reports the error and keeps the question so you can retry; the failed turn's images are sent again when you retry. This only works when the configured model accepts image input.

## Q&A in SQL Studio

When you open the AI panel in **SQL Studio**, the agent is SQL Agent. It receives the editor content, the selection, the context, and the latest job error sent by the application. The agent validates SQL with `EXPLAIN` and offers to insert or open SQL; the editor operation is performed by the UI after you confirm. Kapas on another screen does not know what the editor contains.

If the agent proposes running a statement that writes data, SQL Studio pauses and waits for your confirmation before running it.

## When the connection drops

If the stream is interrupted while the agent is answering, the panel reports the lost connection and **waits** for the run to finish on the server instead of ending the turn immediately.

- The panel checks the conversation status periodically for up to about 10 minutes.
- When the run finishes, the panel reloads the transcript and shows the result.
- If the wait times out, the panel suggests reopening the conversation from **Chat history** to see what the agent did.

## Charts in conversation

The agent can return a table or chart directly in the chat. This is a temporary display, different from a dashboard saved in Superset. To save it, see [Reports and schedules](reports-and-schedules.md).

## Limitations

:::caution Current limitations

- No accuracy measurement for NL-to-SQL is published; always verify important results.
- By default, queries add `LIMIT 100` when the statement has no LIMIT, and read only the first rows of the result. This is a default limit, not a hard cap.
- Search in the Ontology is substring matching and requires correct Vietnamese diacritics; it is not semantic search.
- Aggregation through the Ontology returns at most 100 groups; do not infer the "lowest group across all data" from this set.

:::

## Troubleshooting

| Symptom | Common cause | Resolution |
|---|---|---|
| The **AI Agent** tab is missing | The deployment lacks the `agent` module, or the **AI Features** flag is off | Ask an administrator to check the module and the flag |
| Missing or expired Federated Query token error | Sign-in session expired | Sign in again. Kapas has no fallback account for Federated Query. |
| Agent cannot find a table | You lack permission or the name does not match | Provide the full table name or ask an administrator to grant access. |
| Agent asks for the as-of date again | A balance question is missing the point in time | Answer with a specific as-of date. |
| The panel reports a lost connection | Network or server interruption | Wait for the panel to reload the result, or reopen the chat from **Chat history**. |

## Next

- [Reports, citations, and schedules](reports-and-schedules.md)
- [Agents, skills, and tools](agents.md)
- [SQL Studio](../query/sql-studio.md)
