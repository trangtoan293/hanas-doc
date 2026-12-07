---
title: Data access control
sidebar_label: Data access control
sidebar_position: 5
description: Permission domains in Hanas Data Platform, where to configure each type of permission, Federated Query grants, row access policies, and column masking.
---

Hanas Data Platform enforces permissions in each component. This page helps administrators find where to grant application access, assign object permissions, and restrict access to rows or column values.

## Permission domains

| Domain | What it determines | Mechanism |
|---|---|---|
| Identity | Which groups and roles a user belongs to. | Keycloak and **User Administration** in Hanas Console. |
| Federated Query | Who can read, write, or manage sources, folders, tables, views, or functions. | Object grants to users or roles. |
| Rows and columns | Which rows or column values a user can see. | Row access policies and column masking. |
| Hanas Catalog | Who can view, edit, or collect metadata. | Data Governance roles and asset visibility. |
| dbt | Who can view, edit, and run a project. | dbt roles and per-project permissions. |
| Compute | Who can use Compute and run a Spark project. | Compute roles and per-project permissions. |
| Ingestion | Who can use a connection or run and manage an ingestion flow. | Connection ownership and per-flow permissions. |
| Analytics | Who can use BI dashboards and datasets. | Superset roles mapped from Keycloak. |
| Ontology | Who can open and manage ontology resources. | Ontology roles and application permissions. |

Synchronizing role members from Keycloak to Federated Query updates membership. Configure object grants, Analytics access, and storage permissions in their respective components.

## Where to configure permissions

| Task | Where to do it |
|---|---|
| Manage users, groups, and roles | **Settings**, then **User Administration**. See [Manage users, groups, and roles](../operate/user-management.md). |
| Grant access to a table, view, or folder | The object's permissions interface or SQL `GRANT`. |
| Attach a row access policy or column masking | Use `ALTER TABLE` or `ALTER VIEW` in **SQL Studio**. |
| Assign Data Governance roles | Assign a realm role or a client role on the Data Governance client in Keycloak. |
| Grant dbt or Compute access | Assign the Keycloak role and then check access on the project. |
| Map Analytics roles | Configure Keycloak mappings in the Superset deployment. |

:::note Requirements

In **Settings**, open **User Administration** and select **Roles**. To create, edit, or delete a role, the token needs `manage-realm` for realm roles or `manage-clients` for client roles. `realm-admin` meets both requirements. Console disables the corresponding buttons and indicates the missing permission.

:::

## Hanas Catalog

:::note Requirements

The deployment must enable the Data Governance module. Hanas Catalog uses the highest role from the realm or the configured Data Governance client. A token with no matching role defaults to viewer. A Federated Query administrator has Data Governance admin access.

:::

| Capability | `data-governance-viewer` | `data-governance-editor` | `data-governance-admin` |
|---|:-:|:-:|:-:|
| Search and view details, lineage, tags, glossary, and assertions | Yes | Yes | Yes |
| Edit descriptions and assign tags, terms, owners, and links | | Yes | Yes |
| Add lineage and manage glossaries or tag definitions | | Yes | Yes |
| Delete entities from the catalog | | | Yes |
| View and manage metadata sources, runs, and Secrets | | | Yes |

Data Governance permissions determine which actions you can take. For related datasets, the catalog applies Federated Query visibility, including for Data Governance admins. dbt nodes require a dbt role and view access to the corresponding dataset or path based on the catalog mapping. Mapped Superset datasets require Analytics access and view access to Federated Query tables they read. For dashboards and charts, the catalog also checks which assets Superset exposes to the viewer.

Sign in again after a role change if your current token lacks the new permissions. For SQL visibility on lineage nodes, see [Lineage](lineage.md).

## Ingestion

:::note Requirements

The deployment must enable the Ingestion module. Connections are available to their creator and Ingestion admins. A flow is private by default, with **manage** access for its creator and `ingest-admin`.

:::

| Level | Additional actions on the flow |
|---|---|
| **view** | View the flow, run history, logs, audit information, and watermarks. |
| **run** | Run or cancel an execution, or pause or resume the flow. |
| **edit** | Edit settings, tables, schedules, or webhooks and perform supported data reset actions. |
| **manage** | Share or delete the flow. |

To share with a user, the account must be known to Ingestion. Group sharing requires the `groups` claim in the token. A flow grant lets you use the configured flow. Secrets remain managed through the connection.

:::caution Current limitations

When a Pipeline performs an Ingestion task as its owner, that owner must own the flow or have a direct grant of **run** or higher. Group grants for the Pipeline owner do not count in that run.

:::

## Object grants on Federated Query

You can grant permissions on sources, folders, tables, views, or functions according to the object type. This example grants read access to a customer table for the `data_reader` role.

```sql
GRANT SELECT ON TABLE "lakehouse"."gold_retail"."customer" TO ROLE data_reader;
```

Privileges such as `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `ALTER`, `DROP`, `EXECUTE`, and `MANAGE_GRANTS` depend on the object type. See the [SQL reference](../query/sql-reference.md).

## Row access policies and column masking

A row access policy uses a function that returns a row filter condition. Column masking uses a function that returns the protected column's data type. Create the function before attaching the policy, and verify the result with an account that has the relevant permissions.

This example uses illustrative table, schema, and role names. Replace `<approved_user>` with the identity permitted to see the phone number.

```sql
CREATE FUNCTION security.mask_phone (v VARCHAR)
RETURNS VARCHAR
RETURN SELECT CASE
  WHEN query_user() = '<approved_user>' THEN v
  ELSE '***'
END;

ALTER TABLE "lakehouse"."gold_retail"."customer"
  MODIFY COLUMN phone_number
  SET MASKING POLICY security.mask_phone (phone_number);

GRANT SELECT ON TABLE "lakehouse"."gold_retail"."customer" TO ROLE data_reader;
GRANT EXECUTE ON FUNCTION security.mask_phone TO ROLE data_reader;
```

After creating the corresponding filter function, attach a row policy with `ADD ROW ACCESS POLICY`. To remove masking from the example above, use `UNSET MASKING POLICY`.

```sql
ALTER TABLE "lakehouse"."gold_retail"."account"
  ADD ROW ACCESS POLICY security.branch_filter (branch_code);

ALTER TABLE "lakehouse"."gold_retail"."customer"
  MODIFY COLUMN phone_number UNSET MASKING POLICY security.mask_phone;
```

If you attach a policy to a view, also check direct read permissions on the underlying table. The policy expression determines when rows pass the filter or original values appear.

:::caution Current limitations

Federated Query enforces policies on queries it executes, including queries from **SQL Studio** and SQL clients. When Spark or another application reads directly from the lakehouse, the deployment must enforce access at the storage system or catalog that application uses.

:::

## dbt, Analytics, and Ontology

:::note Requirements

These rules apply when the deployment enables the corresponding module.

:::

- **dbt.** The service applies both the dbt role and project permissions. Project levels are **view**, **run**, **edit**, and **manage**. The owner's access remains subject to their current role. `dbt-admin` has **manage** access, and Federated Query administration does not grant a dbt role automatically.
- **Analytics.** When Superset connects to Federated Query as the viewer, Federated Query applies the viewer's object grants and policies.
- **Ontology.** Access to the workspace depends on the Ontology role. See [Ontology governance](../ontology/governance.md).

## Next steps

- [Manage users, groups, and roles](../operate/user-management.md)
- [Authentication and SSO with Keycloak](../operate/identity.md)
- [Accelerate queries with Reflections](../query/acceleration.md)
- [Metadata ingestion](metadata-ingestion.md)
