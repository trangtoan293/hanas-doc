---
title: Kapas AI
sidebar_label: Kapas overview
sidebar_position: 0
description: "An introduction to Kapas, the AI assistant of Hanas Data Platform: the AI panel in Console, per-screen agents, data Q&A, and the limits to know."
---

Kapas is the AI assistant for Hanas Data Platform. You can ask about data, request a SQL explanation, or perform a task with the tools assigned to an agent.

In Hanas Console, select **AI Agent** on the right edge to open the panel. Object exploration screens may use an **AI assistant** button with Ontology project context.

## Where does Kapas sit in the architecture?

```mermaid
flowchart LR
  U["User"] --> C["Hanas Console: AI panel"]
  K["Keycloak: sign-in and tokens"] --> A["Kapas"]
  C --> A
  A --> L["Large language model (LLM)"]
  A --> O["Ontology"]
  A --> Q["Federated Query"]
  A --> S["Superset"]
  A --> D["dbt Studio"]
```

Kapas is a separate service that runs in the same Kubernetes cluster and uses its own PostgreSQL (with a vector extension) and Redis. Each user has a separate workspace for agents, chat sessions, and schedules.

## How the AI panel works

The panel selects an initial agent based on the screen. For example, **SQL Studio** opens SQL Agent and **Analytics** opens Dashboard Agent. See [Agents, skills, and tools](agents.md) for the screen mapping and module requirements.

On **Home**, Hanas All Mighty uses the interface map to locate menus and explain hidden controls. On **Pipelines** (with the Temporal Pipeline engine), Pipeline Agent explains runs and schedules and can edit the open draft. In the Ontology Workspace IDE, Ontology Assistant works on the current project.

Check the agent name and the **Ontology** field before sending. Each Hanas Analyst chat reads a single published workspace. SQL Agent and Dashboard Agent can also work with **No ontology**.

## Pages in this section

| Page | Content |
|---|---|
| [Ask questions about data in natural language](chat-with-data.md) | Q&A flow, how to ask good questions, reading results, pasting images. |
| [Agents, skills, and tools](agents.md) | The system agents, agents filtered by module, and the tools each uses. |
| [Reports, citations, and schedules](reports-and-schedules.md) | Dashboards, figure citations, Cron jobs, and Inbox. |
| [Safety and access control](safety.md) | Query identity, read-only SQL, sandbox, administration limits. |

Related: [Configure AI models](../operate/ai-models.md), [Kapas API and SSE](../develop/kapas-api.md), [Embed Kapas](../develop/kapas-embed.md).

## General requirements and limitations


:::note Requirements

The panel requires the Kapas module and **AI Features**. To send a question, you need a valid Kapas session and a configured model. The agent needs its target service running: Federated Query, Ontology, Superset, or dbt Studio depending on the tool. Without it, the agent using that tool reports an error instead of answering.

:::

:::caution Current limitations

For important figures, open the citation when available and compare the answer with the source or query results.

:::

## Next

- Start with [Data Q&A](chat-with-data.md).
- Administrators: read [Safety](safety.md) before granting broad access.
- Infrastructure administrators: [Configure AI models](../operate/ai-models.md).
