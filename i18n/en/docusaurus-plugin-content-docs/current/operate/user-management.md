---
title: Manage users, groups, and roles
sidebar_label: Manage users
sidebar_position: 7
description: Create and manage users, groups, and roles in Console Settings, synchronized through Keycloak to Federated Query and applications.
---

In Hanas Data Platform, administrators use **Settings** > **User Administration** to manage users and roles in Hanas Console. Manage groups in Keycloak.

## Concepts

```mermaid
flowchart LR
  A["Console Settings"] --> B["User API"]
  B --> C["Keycloak: users, groups, roles"]
  B --> D["Federated Query: users and roles"]
  C --> E["Token: roles and groups claim"]
  E --> F["dbt, Ontology, Ingestion, Hanas Catalog, Superset, Iceberg catalog"]
```

- Keycloak is the identity source. Users, groups, and roles are created there.
- Federated Query receives a synchronized copy of users and roles to enforce data permissions.
- Every other application reads roles and groups from the user's token and decides access itself. See the role table in [Authentication and SSO](identity.md).

## Settings layout

**Settings** groups pages by task. Visible tabs depend on the module configuration and the current user's permissions.

| Group | Tabs |
|---|---|
| **User Administration** | **Users**, **Roles**, **Permissions** |
| **Integrations** | **BI Applications**, **External Tokens**, **AI Config** |
| **System** | **Preferences**, **Support**, **Compute** (only with the `compute` module) |
| **Custom** | **SQL Query Config** |

Groups and tabs for modules outside the deployment do not appear. A deployment without Compute, for example, has no **Compute** tab under **System**.

**System** > **Preferences** holds global switches: **AI Features**, **Develop**, and **Data Governance**. A switch only acts inside modules the deployment already has; an administrator cannot enable an absent module. The bootstrap Job turns Data Governance on when the package includes `governance`, because the backend defaults it off.

## Requirements

- An account with the `admin` role and `realm-management` permissions for user management to act on Keycloak.
- Hanas Console, User API, Keycloak, and Federated Query running.
- Depending on the module, use `ontology-admin`, `ingest-admin`, `maintenance-admin` or Hanas Catalog administration rights.

If the token lacks `realm-management` roles, the UI shows a warning and create, edit, and delete calls are rejected by Keycloak with `403`.

## Steps

### Create a user

1. Open **Settings** > **User Administration** and select the **Users** tab.
2. Choose **New User**, then enter the username, email, full name, and initial password.
3. Select roles from the application permissions shown in the form.
4. Select **Create User**. The User API creates the user in Keycloak, then provisions a Federated Query identity. If the second step fails, the API attempts to roll back the new Keycloak account.

The username must match the SSO claim exactly (`preferred_username`), otherwise the first sign-in does not map to the pre-created user. Usernames may not contain uppercase letters.

### Create roles and groups

1. Under **Settings** > **User Administration**, open the **Roles** tab.
2. Choose **New Role**, set the name, pick the scope (Keycloak or Federated Query), and add a description.
3. Assign users with **Assign**, or open **Permissions** to grant privileges on data objects.

Create groups directly in Keycloak. Groups appear in the `groups` claim as full paths. Ingestion uses that claim when you share an ingestion flow with a group.

The **Roles** tab also syncs role membership from Keycloak to Federated Query: choose **Sync all**, review the changes, then apply. Only direct assignments count; users who inherit a role through a group or composite role are ignored.

### Assign application roles

Assign roles per application, for example `ontology-editor` for ontology designers, `dbt-editor` for dbt users, `data-governance-editor` for metadata stewards, and `compute-user` for Spark users. The full list is in [Authentication and SSO](identity.md).

When the Iceberg catalog management UI is enabled, assign the application role and create a catalog principal that matches the sign-in name. The bootstrap Job creates a principal for the initial administrator.

### Verify maintenance and monitoring access

:::note Conditions

When deploying `maintenance`, create or verify the `maintenance-viewer` and `maintenance-admin` realm roles in Keycloak. Review role inheritance through composite roles before granting access.

:::

- For a user who needs to edit one table’s schedule, verify `ALTER` on that table in Federated Query. Enabling a schedule first grants no special ownership. `maintenance-viewer` extends read access to all catalogs.
- Reserve `maintenance-admin` for people who manage all tables, change retention policies, manage optimizers or roll back tables.
- For **Platform health**, test with `dbt-editor`, `dbt-admin`, `compute-user` or `compute-admin` on the realm or dbt client. Test silences separately with a Federated Query `ADMIN` account.

:::caution Current limitations

When Federated Query runs without access control and omits the permissions list, all users can edit schedules on tables they see. Test with a restricted account before enabling [Table Maintenance](../query/table-maintenance.md).

:::

## Verify permissions

Synchronizing roles does not grant all data permissions. Three kinds of permission are independent:

| Permission kind | Managed in |
|---|---|
| Application access | Keycloak roles. |
| Data object access (source, workspace, folder, view, table) | Federated Query grants; see [Data access control](../govern/access-control.md). |
| Superset and storage access | Superset roles and the matching storage credentials. |

**Permissions** shows direct and role-based grants. When the direct grant list reaches its 100-row limit, select **View all** to use a SQL query.

After creating a user, sign in with a restricted account and confirm they see and query only permitted data. Hidden menus do not replace backend enforcement.

## Limitations

:::caution Current limitations

Some changes do not apply to tokens already issued. Users must sign in again, or reload the page, to pick up new roles or groups.

:::

:::note Condition

Changing the application admin password directly in Keycloak can be reset to the secret value when the seed Job runs again. Change passwords through the secret configuration; see [Authentication and SSO](identity.md).

:::

## Troubleshooting

- A user signs in but an application returns `403`: check the matching role and sign in again.
- User creation fails with `403` from Keycloak: the token lacks `realm-management` (`manage-users`, `view-users`).
- A user cannot see an ingestion flow shared with a group: check the `groups` mapper and group assignment.
- A user is missing from Federated Query: have them sign in through SSO once, or create them on the **Users** tab first.

See also [Troubleshooting](troubleshooting.md).

## Next

- [Authentication and SSO with Keycloak](identity.md).
- [Data access control](../govern/access-control.md).
- [Health checks and monitoring](health-checks.md).
