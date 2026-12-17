---
title: Ontology governance
sidebar_label: Governance
sidebar_position: 7
description: The draft, review, publish, and deployment flow, release gates, audit, roles, and ontology import/export.
---

This page covers ontology change control in Hanas Data Platform, from draft permissions to publication and moving definitions between workspaces. It is for ontology admins and approvers. In Hanas Console these operations live under **Ontology** > **Governance**.

## Roles

| Role | Permissions |
|---|---|
| `ontology-viewer` | Read the catalog, records, and queries; manage own saved filters and personal dashboard. |
| `ontology-editor` | As viewer, plus author concepts, relationships, mappings, presentation, and metrics; open the Project IDE, validate, and submit drafts. |
| `ontology-admin` | As editor, plus publish, roll back, deployments, workspace management, templates, and AI configuration. |
| `ontology-action-worker` | Role for machine accounts that process action requests. Admins can also call worker operations. |

Roles come from the user's identity; see [User, group, and role management](../operate/user-management.md). The tenant is taken from the token, not from the request body.

:::caution Current limitations

A workspace is a project scope, but there is no separate member list per workspace. Access is based on role and tenant. The `hidden` flag and business groups are not access control; use grants, row access, and masking in Federated Query, see [Data access control](../govern/access-control.md).

:::

## Draft, review, publish

1. **Draft**: an editor authors the canonical document and manifest, in Workbench or the Project IDE. A draft does not change the serving runtime.
2. **Review**: the editor reviews impact and sends the draft to `pending_approval`. The draft is locked for editing. The submitter or an admin can withdraw it; an admin can reject it with a reason.
3. **Publish**: an admin checks the checksum and compiles the preview, approves the revision, then creates and activates a deployment.

An admin can publish a valid draft directly, so submitting is not mandatory for an admin.

Both publication flows use a preview to compile the draft against the source schema and compare it with the serving revision. Available actions depend on the screen and role.

## Revisions and deployments

A revision, an approved revision, a deployment, and the serving runtime are different objects. A saved version is not necessarily serving.

| Deployment step | Meaning |
|---|---|
| Prepare | Build the projection from the approved revision. |
| Health check | Check the deployment's state. |
| Preview activate | Review the impact of switching the runtime. |
| Activate | Activate with a generation check to avoid overwriting on conflict. |

Cached results are refreshed when the runtime changes. **Rollback** creates a draft from an older revision and goes through the same release gates; it asks for confirmation when the operation removes dependent resources. Version history is kept after a rollback.

Archiving a workspace stops its serving deployment and takes the project out of **Explore**. Permanent deletion requires archiving first and releasing the active runtime pointer. Deletion also removes the workspace's revisions, deployments, import sessions, and action requests.

## Governance gates

Before release the system runs these checks.

- Permissions: an editor cannot change the serving state, writeback rules, or actions; interfaces are admin scope. The system compares the privileged part of the manifest before and after.
- Checksum: content changed after preview must be reviewed again.
- Compile and source schema: datasets, columns, and types must still be valid.
- Mapping: entities that need a runtime must have a dataset and primary key.
- Agent: no AI job is running.
- Impact: dependent resources are reviewed before a breaking change.

These gates rest on roles and release checks. They do not sync classifications from an external governance system to grant runtime access.

### Confirming the removal of live resources

In the Project IDE's **Publish** dialog, an admin reviews the live datasets, fields, and relationships the draft would remove. If removal is the only blocker, acknowledge the list to continue. Fix any other blockers in the draft and reopen the preview. Use **Version history** to compare and inspect earlier revisions.

Before selecting **I have read the list and agree to remove these resources**, check dependent record lookups, metrics and relationships. For an unintended removal, close the dialog and restore the resources in the draft.

## Audit

The audit log records tenant, actor, action, resource, and details. Key operations — submit, reject, import, publish, activate, and action requests — are all recorded. An admin reads the audit log through the UI or the API.

The audit log keeps ontology changes, not a copy of business data, which stays in Federated Query.

## Import and export

You can export definitions as a ZIP package and import them into another workspace. There are three package types.

| Package | Content |
|---|---|
| Canonical model | Canonical concepts and relationships, without mappings. |
| Mapping | Mappings and manifest, with references to the ontology used. |
| Full bundle | Both ontology and mappings. |

Export prefers the approved revision, then the serving revision, then the draft. A package holds no records, action approvals, deployment state, or credentials; the system scans and blocks secret-like keys, but that is a key-name check, not a guarantee against leakage in free-text descriptions.

In Workbench, check **Current project** and open **Import & Export**. Export remains available while a draft awaits review. To import changes, withdraw the submission under **Check & publish** if authorized.

1. Upload the package into an import session; nothing changes in the runtime yet.
2. The system matches resources by canonical identity, not display label.
3. For each resource choose `CREATE_NEW`, `MATCH_EXISTING`, or `SKIP`; decisions can be applied in bulk.
4. Resolve blockers, then apply the import to the draft. All changes are written in one transaction.
5. Validate, review, and publish as usual.

You can also import a canonical YAML or JSON document straight into a draft. Files must be UTF-8 and at most 5 MiB. ZIP packages are at most 20 MiB compressed and 50 MiB uncompressed.

:::caution Current limitations

Excel import and export are not supported. Only YAML, JSON, and ZIP packages. Import in the Project IDE overwrites the whole draft with no per-resource reconciliation step.

:::

## Shared templates

Admins manage templates and versions under **Ontology** > **Settings** > **Shared templates**. See [Banking industry ontology templates](industry-templates.md) for importing seeds, publishing a version, and checking workspace usage.

## Troubleshooting

| Symptom | Resolution |
|---|---|
| Cannot publish | Read the issues in the release preview; stop running agent jobs. |
| Checksum does not match | Reload the draft and review the preview again. |
| Import is blocked | Resolve remaining `UNRESOLVED` decisions or conflicts. |
| Rollback asks for confirmation | Review the affected dependent resources. |
| Workspace is gone from Explore | Check whether it was archived and whether the deployment is still active. |

## Next steps

- [Ontology Workspace](workspace.md) for the authoring flow.
- [Banking industry ontology templates](industry-templates.md).
- [Ontology API](../develop/ontology-api.md) for deployment and portability.
