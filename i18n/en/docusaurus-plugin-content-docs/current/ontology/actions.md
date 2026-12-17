---
title: Actions and change requests
sidebar_label: Actions
sidebar_position: 6
description: Submit and approve action requests, track worker processing and distinguish external actions that call a business API.
---

In Hanas Data Platform, an action describes a proposed change to a record, such as raising a limit. This page covers submitting a request, approving it, and tracking its outcome.

| Goal | Workflow |
|---|---|
| Propose a record change for approval | Submit an action request from the record. An external worker (a machine account with the `ontology-action-worker` role, deployed by the integrator) picks up approved requests and reports the outcome. |
| Call a business system API | External actions (Preview) require a separate writeback service. Execution is disabled in this Console release. |

## Concepts

An action has a target object type, parameters, a proposed change, and an approval policy. Each request stores the values before the change, the proposed change, the parameters, the ontology revision, and the approval policy at submit time.

The **maker-checker** flow requires another person to decide on a request you submit. This rule applies to both approval and rejection. The approver's scope can be tied to record property values.

| Role | What they do |
|---|---|
| Submitter | Creates a request from the record detail page, follows it, and cancels it while it is still pending. |
| Approver | Works the approval inbox, compares the change, approves, or rejects with a reason. |
| External processor | A machine account with the `ontology-action-worker` role that takes approved requests, performs them, and reports the result. |

## Request lifecycle

```mermaid
flowchart LR
  P["pending_approval"] -->|"Approve"| A["approved_waiting_external"]
  P -->|"Reject or cancel"| X["rejected / cancelled"]
  A -->|"Worker takes it"| R["processing"]
  R -->|"Done"| C["completed"]
  R -->|"Error"| F["failed"]
  F -->|"Retry"| A
```

1. The submitter creates a request; it starts as `pending_approval`.
2. An approver approves or rejects it. An approved request becomes `approved_waiting_external`.
3. The external worker takes it (`processing`), performs it in the source system, and reports completion with an external reference, or reports an error.
4. A failed request can go back to the external queue with a retry.

The `completed` status records what the worker reported. It does not by itself prove the source system changed.

## Using the flow

### Submitting a request

1. Open the detail page of a record that has an action.
2. Choose the action, enter parameters, and submit the request.
3. Follow it in the record's request list, or in **Ontology** > **My requests**.

**My requests** collects the requests you submitted within the tenant, with their status and an external reference when the worker provides one. You can cancel a request still pending approval; the record content is unchanged.

### Approving a request

1. Open **Ontology** > **Approval inbox**.
2. Review the project, requester, record, and the table of values before and after the proposed change.
3. Choose **Approve** or **Reject** with a reason so the requester knows what to fix.

The inbox only shows requests matching your maker-checker role and scope; it can be empty while other requests wait for someone else.

:::note Requirements

Submitting a request from the Console requires Ontology viewer access and a record with a defined action. The **Approval inbox** menu is visible to viewers. The action policy determines who may decide on each request.

:::

If the request version changed or the request was already processed, the Console shows **The request has changed**. Refresh the list and review any pending request before deciding.

## External actions (Preview)

An external action describes a governed call to a business API, such as a request to update contact details. A [dashboard](dashboard.md) component can declare the action name. Saving the component checks that declaration without sending data to the business system.

:::note Requirements

Deploy the separate writeback service and configure its connection in Ontology. The action must be published, enabled, available in the workspace and runnable by the caller. This Hanas Console release disables execution from records and tiles. The action request workflow above remains available.

:::

## For developers

Request endpoints sit under the Action group on the [Ontology API](../develop/ontology-api.md) page. An external worker uses the `ontology-action-worker` role to list, take, complete, fail, and retry requests.

## Troubleshooting

| Symptom | Resolution |
|---|---|
| The old action-invoke endpoint errors | Use the request-submit endpoint. |
| A request sits in the approved state | No worker has taken it; check the external processor. |
| Cannot approve your own request | Maker-checker requires a different approver. |
| A request is missing from the inbox | It falls outside your approval role or scope. |
| A decision is refused because the request changed | Reload the list and decide again on the latest version. |
| A request failed while being performed | Contact the project administrator with the error detail before resubmitting, to avoid doing it twice. |

## Next steps

- [Ontology governance](governance.md) for roles and audit.
- [Explore objects](explore.md) to open a record.
- [Ontology API](../develop/ontology-api.md) to integrate a worker.
