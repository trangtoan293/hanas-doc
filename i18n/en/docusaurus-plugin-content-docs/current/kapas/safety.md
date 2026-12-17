---
title: Safety and access control in Kapas
sidebar_label: Safety
sidebar_position: 4
description: Which identity Kapas queries data under, how read-only SQL is enforced, the role of the sandbox, tool approval levels, and the administration limits to know.
---

This page describes honestly how Kapas protects data and where you should not assume. Administrators should read it before granting Kapas to many users.

## Principles

Kapas does not grant data permissions itself. Permissions on tables, rows, and columns are decided by Federated Query, Ontology, Superset, and dbt Studio. Kapas tries to call these services with your identity; a few paths have exceptions, listed below.

Whether Kapas appears in Console is decided by two layers: the `agent` module in the deployment and the **AI Features** flag. When an administrator turns the flag off, the AI panel and the **AI Agent** tab disappear for every user on their next refresh; per-person agent access is granted by an administrator inside Kapas.

## Query identity

| Integration | Runs as | Notes |
|---|---|---|
| Federated Query (AI panel) | End user | Kapas uses your Federated Query token, or exchanges your Keycloak token for a Federated Query token (RFC 8693). A missing or expired token is an error; there is no fallback service account. |
| Ontology (objects, metrics, Concept, Mapping) | End user | Your JWT is forwarded; Ontology checks workspace permissions. |
| Superset | End user | Your token, or a token exchanged for Superset; Superset must accept it. |
| Knowledge Platform | End user | Token exchanged for its own audience; the target service limits the search scope. |
| Catalog metadata | Possibly a shared account | When a token cannot be exchanged, Kapas signs in with a service account. That path cannot attribute actions to a person. |
| dbt Studio | End user, with exceptions | When the token is missing or the connection cannot be resolved, an older fallback path uses the service account's token. |
| Embedded applications and the sync API | Depends on the host app | See below. |

:::caution Current limitations

With embedded integration, Kapas does not exchange Federated Query token the way Console does. The host application must send the end user's token in the request. If the host sends the wrong token or shares one token, queries run with that token's permissions. See [Embed Kapas](../develop/kapas-embed.md).

A Kapas API key represents a service account and does not act as a specific person. Do not use one shared key for several people's chats.

Scheduled jobs have no user session; see [Reports and schedules](reports-and-schedules.md).

:::

Each user has a separate workspace, chat history, and memory. Kapas separates by user, not by organization; colleagues do not automatically share agents or conversations.

## Read-only SQL

The query tools of Hanas Analyst and SQL Agent accept only `SELECT` or `WITH` statements:

1. Keywords that change data or privileges (such as `INSERT`, `UPDATE`, `DELETE`, `DROP`, `CREATE`, `ALTER`, `TRUNCATE`, `MERGE`, `GRANT`, `REVOKE`) are blocked.
2. A statement without `LIMIT` gets `LIMIT 100` appended.
3. `EXPLAIN` runs first, then execution; both steps have a timeout.

This is pattern matching, not a full SQL parser, and `LIMIT 100` is not a hard cap. The real protection is still your account's permissions at Federated Query: if you only have read access, you cannot write even when a statement passes the check. Use workload management to limit resources, see [Engines, queues, and workload management](../query/workload-management.md).

Write tools against other systems (creating dashboards, editing metadata, writing dbt files) exist on the relevant agents and are not bound by this read-only rule.

## Sandbox

There are two different layers:

| Layer | Purpose | Default in the Hanas Helm deployment |
|---|---|---|
| Operating-system sandbox for tools | Limits what tools can run and which files they touch | Production policy requires it on |
| Per-user remote execution space | Runs agent code in a dedicated Pod with resource and network limits | **Off** |

With remote execution off, do not describe the deployment as isolating every user at the container level. Turning it on needs a runtime, storage, and network policy, and the default network policy can block access to internal endpoints.

Most Hanas data agents keep shell, Python, file, and browser tools off in their templates. Hanas Analyst does not declare them all, so it may have some default tools such as running Python; administrators should review the enabled tools per agent in Kapas Console.

When you select an ontology, Kapas scopes ontology read tools to the chat workspace. Federated Query still checks table access. Pipeline Agent can save a requested edit directly to the open draft. Review the draft before publishing.

## Approval and tool control

Open **Tool Execution Security** below the AI panel input to set the approval level for this chat. Until you choose a level, the panel displays the agent default.

| Level | Behaviour |
|---|---|
| **Strict Mode** | Every tool call needs approval. |
| **Smart Mode** | Low-risk tools run on their own; medium-risk tools and above need approval. |
| **Auto Mode** | Only tools marked as needing approval ask; the default for most agents. |
| **Off Mode** | Nothing asks; the approval check is skipped. |

Points to know:

- An "always ask before creating" line in a prompt is guidance for the model, not an enforced gate.
- **Off Mode** lets every tool call through without Kapas approval policies; sandboxing still applies. The target service checks permissions for the identity the tool uses (see the identity table above).
- Embedded applications receive approval requests over SSE and must show them to the user, see [Kapas API](../develop/kapas-api.md).

If you need a guaranteed confirmation gate for write actions, set the approval level at the deployment or agent level and test it before real use.

## Content guardrails

Kapas has a guardrails module (PII masking, input and output checks) and a configuration screen. The module is off by default and is not officially supported on the main chat path yet. Do not treat it as a layer that blocks sensitive data.

## Administration limits

:::caution Current limitations

- Kapas holds no row-access or masking policy. Configure those at Federated Query, see [Data access control](../govern/access-control.md).
- The catalog and schema metadata cache (300 seconds) is shared within one process and is not partitioned per user. In a multi-user environment, cached metadata may be returned to a different user. Assess this risk before using it with sensitive metadata.
- The default deployment runs one replica; request limits and token budgets apply per process and are soft limits.
- Agent access is a shared list an administrator grants; if the database fails while loading the list, the system may allow access instead of denying it.
- The administrator role comes from Keycloak roles when the user is first created; later role changes may not sync immediately. Recheck after changing a role, see [User management](../operate/user-management.md).
- Langfuse tracing can be enabled; leaving it empty (the default) means it does not run.

:::

## Recommendations for administrators

1. Use Keycloak SSO for every Kapas user; do not use shared accounts.
2. Keep data permissions tight at Federated Query; treat Kapas as having exactly the asking user's permissions.
3. Review the enabled tools per agent; turn off tools you do not need.
4. Set a suitable default approval level; limit users' ability to choose **Off Mode** for agents with write tools.
5. With embedded integration, verify the host sends the end user's token.
6. Monitor token usage and Federated Query job history for audit.

## Next

- [Authentication and SSO with Keycloak](../operate/identity.md)
- [Configure AI models](../operate/ai-models.md)
- [Data access control](../govern/access-control.md)
