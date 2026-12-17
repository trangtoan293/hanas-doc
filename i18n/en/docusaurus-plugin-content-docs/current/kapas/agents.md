---
title: Agents, skills, and tools
sidebar_label: Agents, skills, and tools
sidebar_position: 2
description: The Kapas system agents, which agents are filtered out when a module is absent, the tools each agent can use, and how skills support agents.
---

In Hanas Data Platform, Kapas organizes work around **agents**. Each agent has its own instructions, a set of enabled tools and, where needed, attached skills. This page lists the system agents, how the AI panel picks an agent, and their main tool groups.

## Concepts

| Concept | Meaning |
|---|---|
| Agent | An assistant specialized in one task, created from a template. |
| Tool | An action an agent can call, such as reading a schema, running a query, or creating a chart. |
| Skill | A package of domain guidance that an agent loads when needed (for example, how to choose a chart). |
| System agent | An agent supplied with Hanas. Availability depends on configuration and grants. |

You can see and use only the tools enabled in an agent's template. One agent does not automatically have all the permissions of another.

## Agents by screen

| Screen | Initial agent | Work |
|---|---|---|
| **SQL Studio** | SQL Agent | Write, explain, and check SQL using editor context. |
| **dbt Studio** | Data Modeling Agent | Read and edit files and check models in the dbt project. |
| **Home** | Hanas All Mighty | Explain how to use Hanas from the interface map. |
| **Pipelines** | Pipeline Agent | Explain runs and schedules and edit the open draft. Needs the Temporal Pipeline engine. |
| **Analytics** | Dashboard Agent | Validate a spec and apply it to a draft dashboard in Apache Superset. |
| Ontology Workspace IDE | Ontology Assistant | Edit workspace files, validate configuration, and run authorized steps. |
| **Ontology** › **Dashboard** | Ontology Dashboard | Create and edit components for an [Ontology dashboard](../ontology/dashboard.md). |
| Other screens | Hanas Analyst or the configured default agent | Ask for figures, find tables, and run read queries with your access. |

The panel waits for the Kapas agent list before sending the first message to the screen’s agent. Check the name at the top of the panel. On screens without a dedicated agent, such as **Compute Engine**, the panel tells you when the default agent lacks screen context.

### Ask how to use Hanas

Ask “Where do I create a schedule?” or paste an exact error message. Hanas All Mighty looks up menus, button labels, permissions and visibility conditions. It gives menu paths without exposing internal addresses and cannot operate the interface for you. Hanas Analyst can also consult this map for platform questions.

:::note Requirements

Administrators can use the question mark labelled **Ask how to use Hanas (Hanas All Mighty)** in the panel to start a guide chat from another screen. Choose **New chat** to return to the screen’s agent.

:::

### Work with Pipeline Agent

1. Open **Pipelines** and select a pipeline or run. The agent reads the screen when you send the question and can navigate to a requested pipeline or run.
2. Ask “Which step caused the failure?” to distinguish the root error from skipped steps. The agent consults the pipeline knowledge pack to explain status codes, error types and warnings about retrying.
3. For a Condition step, ask why it chose a branch. Compare the value read from the previous step with the other operand. A missing field differs from a zero value. Check the step note if the rules were skipped.
4. Ask about a date range to distinguish skipped, rescheduled and waiting runs. You can also ask which pipelines are failing, schedules are paused or pools are full.

To request an edit, save or discard pending changes and give a specific instruction such as “Add a step after validation”. With your permissions, the agent can edit settings and add or remove steps and arrows in the open draft. It requests a reload after saving. Review, publish and run the [pipeline](../transform/pipelines.md) yourself.

## Agents filtered by module

:::note Requirements

The panel filters agents by template ID and deployed module. Each tool needs access to its target service.

:::

| Filtered agents | Required module |
|---|---|
| Data Modeling Agent | dbt Studio |
| Dashboard Agent | Analytics |
| Ontology Assistant, Concept Copilot, Concept Mapping Copilot | Ontology |

Agents created by your organization depend on their own configuration. For Catalog Steward, verify which metadata service the agent is configured to call.

## Main tool groups

### Federated Query

| Tool | Function |
|---|---|
| Browse catalog, find table paths | Lists sources, spaces, and folders; finds the full path instead of guessing names. |
| Read schema | Gets column names and types. |
| Check SQL | Uses `EXPLAIN` to validate without returning data. |
| Safe query (single or batch) | Runs read-only `SELECT`/`WITH`. See [Safety](safety.md). |
| Read Reflection, user, and role information | Reads metadata only; still follows your permissions. |

### Ontology and metrics

| Tool | Function |
|---|---|
| Object type catalog | View the list, then property, link, and metric details. |
| Query, search, aggregate | Filter, sort, search by substring, group, and compute count/sum/avg/min/max. |
| Get object, follow link | Read one object by primary key and follow declared relationships. |
| Find and run metrics | Build SQL from a metric definition (simple, ratio, derived), then run a read-only query. |
| Concept and Mapping tools | Read run context, write proposals, check, and handle blockers. |
| Ontology editor tools | Read, write, edit, delete, and rename files in a workspace; run Validate, Compile, and individual pipeline steps. |

### BI, catalog, and dbt

| Group | Function |
|---|---|
| Superset | Find existing objects, read dataset context, create or edit datasets, charts, dashboards, and layouts; use dashboard templates. |
| Dashboard spec | Open, read, edit, write, and undo the spec; validate and apply it as a draft dashboard, with a screenshot for the agent to self-review when available. |
| Catalog | Find assets, view lineage, check metadata completeness and freshness; edit descriptions, tags, and owners; create glossary terms. |
| dbt | Read and write project files, view models and lineage, run dbt commands, run read-only warehouse queries, and build and render boards. |
| Compute | List projects, run a notebook cell, and read a run's results and errors. |

Write tools (creating charts, editing metadata, writing dbt files) change real systems. Review the agent's proposal before you confirm; see [Safety](safety.md) for the limits of the approval mechanism.

## Tool approval levels

Use the control below the message box to view the chat's approval level. If the chat has no selected level, the panel shows the agent's default. See [Safety and access control](safety.md) before using an agent with write tools.

## Skills

The templates work across industries. Include your business terminology, units and reporting period in the question.

Skills attached to an agent provide domain guidance, such as how to choose a chart type by purpose and data shape, the 12-column layout, how to answer questions about project data, and how to read and edit ontology files. Administrators view and enable skills for each agent in Kapas Console. A skill existing in the system does not mean every agent is using it.



## Next

- [Data Q&A](chat-with-data.md)
- [Reports, citations, and schedules](reports-and-schedules.md)
- [Embed Kapas in an application](../develop/kapas-embed.md)
