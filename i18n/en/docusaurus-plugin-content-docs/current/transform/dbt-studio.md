---
title: dbt Studio — projects and the IDE
sidebar_label: dbt Studio
sidebar_position: 1
description: Create and share dbt projects, configure targets and table locations, and develop models in Hanas Console.
---

dbt Studio in Hanas Data Platform helps analytics engineers develop SQL models, test data, and manage project code in Hanas Console.

## Concepts

A project includes models, source declarations, tests, macros, and packages. A connection identifies the target system. Each target is a configuration in `profiles.yml` that dbt can use for a run. The manifest provides model-level dependencies for lineage in the IDE.

## Requirements

:::note Requirements

The deployment needs the dbt module and dbt runner. You need a `dbt-viewer`, `dbt-editor`, or `dbt-admin` role and access to the project. Creating a project requires `dbt-editor` or higher. Running on **Compute Engine (Spark)** also requires the Compute module and `compute-user` or higher.

:::

## Create and share a project

1. Open **dbt Studio** → **Projects** and select **New project**. Use **Restore from backup** if you have a backup package.
2. Enter the **Project name** and choose `dbt init`, the Data Vault template, or **Clone from Git repository**. For private repositories, use a PAT for HTTPS or a private key for SSH.
3. If the project runs on the platform's Federated Query, under **Where tables go** choose a Lakehouse source and **Folder** to override the default location. If the folder does not exist, read the warning; for a Lakehouse source, **Create project** stays disabled until you choose an existing folder.
4. The default, **Everyone with a dbt role: view**, lets anyone with a dbt role read the project. Choose **Only me** for a private project or **Everyone with a dbt role: edit** for shared editing.
5. Select **Create project**, then check the connection and target before running dbt.

The `dbt init` option removes the example models and their tests. In an empty project, **Build All** can complete without building any models. For the Data Vault template, review the business keys and history rules before use.

| Project level | Access |
|---|---|
| **Can view** | Read code, lineage, schedules, runs, and logs. Use read tools such as **Preview**, **Compile**, and **Explain query plan**. |
| **Can run** | Also run dbt commands, generate docs, and cancel runs. |
| **Can edit** | Also edit code, change the project through Git, set variables, manage schedules, and download a backup. |
| **Can manage** | Also change sharing and move the project to the Trash from the project list. |

Each level includes the previous levels. The project owner and `dbt-admin` have management access. Use **Share** in the IDE to grant access to a person, a Keycloak group, or everyone with a dbt role. The `dbt-viewer` role caps access at view. Restoring from the Trash and permanently deleting a project through the Console are available to `dbt-admin`.

The overview counts **Models** from available manifests and reports projects without a manifest separately. **Failed runs (24 h)** opens the failed run list. Use **?** to replay the tour for the current screen.

## Work in the IDE

The top bar shows the project, Git branch, and target. The file tree and **Source Control** are on the left. The editor offers **Preview**, **Compile**, **Run**, and **Args** for a model. See the results in **Query**, **Compiled SQL**, or **Terminal**. Multiple editors can work on the same project and edit a SQL model together in real time. Files such as `profiles.yml` and `package-lock.yml` are excluded from live editing. If synchronization stops, compare your local copy with the saved version before writing again.

**Preview** and inline SQL queries can return cached results. Check the retrieval time and refresh the preview when you need current data.

The right rail contains the dbt command menu, **Project settings**, and the docs button. The docs button changes from **Generate and view dbt docs** to **View dbt docs** after generation. You can share the docs page link with anyone who has view access to the project. The IDE's **Delete Project** button is available to `dbt-admin` and sits outside the command menu.

### Develop a model

This example uses the `account` table from the `bronze_retail` source. Declare the source in the project's YAML before referencing it from SQL.

```yaml
version: 2
sources:
  - name: bronze_retail
    database: Lakehouse
    schema: bronze_retail
    tables:
      - name: account
```

```sql
-- models/staging/stg_retail_account.sql
select account_id, customer_id, account_status
from {{ source('bronze_retail', 'account') }}
```

1. Create the model and save the file before checking it.
2. Select **Compile** to inspect the SQL after dbt resolves references and configuration.
3. Select **Preview** to inspect sample data. Use **Explain query plan** in the menu next to **Preview** to inspect the plan.
4. Select **Run** to build the model on the selected target. Watch the result in **Terminal**.
5. Add descriptions and tests in YAML before scheduling the model.

## Connections, targets, and table locations

The `dev` target uses the project connection. The form defaults to the platform Federated Query connection. When both engines are available, you can select Spark for a compatible project. The advanced connection picker is normally hidden. A `dbt-admin` manages connections, attaches the project connection, configures additional targets, and can regenerate `profiles.yml`. Federated Query administration does not grant the dbt admin role.

:::note Requirements

The platform Federated Query connection uses the caller's identity. For Keycloak over HTTP in PAT mode, Hanas Console obtains a per-user PAT from your signed-in session when you open dbt Studio. In token exchange mode, the runner uses the Keycloak flow. Scheduled runs use the schedule creator's identity and the deployment's authentication requirements.

When runner isolation is enabled, project code runs under a separate Unix account from the service process.

:::

A **Compute Engine (Spark)** target runs commands that need a warehouse in a Spark driver. **Compile**, **Preview**, and docs generation wait for a Spark session. The first operation may wait for resources. To develop on Spark, use Compute for `dev`. Additional Compute targets must be named `prod` or `production`. See [Compute](compute.md) for namespaces and execution behavior.

### Where tables go

Under **Project settings** → **General** → **Where tables go**, users with edit access select a Federated Query target, the Lakehouse source, and a **Folder**, then select **Save location**. The line above the editor shows the destination for the selected target.

For Studio-managed profiles on a Federated Query connection that uses individual identities, the target determines the destination.

| Target | Tables, incremental models, seeds, and snapshots | Views |
|---|---|---|
| `dev` and other nonproduction targets | `$scratch.<folder>__dev_<user>` | Project folder in your personal space |
| `prod`, `production` | Shared `<source>.<folder>` | Project folder in the shared space |

The adapter may append the model schema. The model's `database` setting does not change table placement. Production runs require write access to the shared destination.

Studio checks the target location first, then the project location for the same connection, then the connection itself. Watch for a shared `$scratch` warning when no Lakehouse is configured. If you manage `profiles.yml` yourself, check the destination for each target in that file.

## Work with Git

1. Open **Source Control**, review the diff, and stage the files for one change.
2. Review **Staged Changes**, enter a message, and select **Commit**. If nothing is staged, the commit includes all changes.
3. Sync the branch from the remote before selecting **Push** if the remote has newer commits. Resolve conflicts, stage the resolved files, and finish the merge.

Git writes require edit access. The team shares the current branch and workspace changes. Coordinate with other editors before switching branches under **Branches**. Use **Stash changes** to set aside uncommitted work and **Stashes** to apply it again. Check the remote if **Pull** or **Push** is disabled.

Git PATs and SSH keys are stored per user and project. Only a `dbt-admin` can initialize Git or change the remote.

## Back up and restore

In **Projects**, select **Backup** on the project card to download the code and configuration. The archive excludes Git history, logs, `target`, and `dbt_packages`. Select **Restore from backup** and upload the archive to create a new project. Review restore warnings and verify connections, targets, variables, and schedules before running it.

## Troubleshooting

| Symptom | What to check |
|---|---|
| The IDE is read-only | Check your role and project access. |
| Compile cannot resolve a source or ref | Check the declared names and installed packages. |
| Changing the table location has no effect | Check the target, whether Studio manages the profile, and the fully qualified table name after the next run. |

## Next steps

- [Run, test, and schedule dbt](dbt-runs.md).
- [Modeling standards](modeling-standards.md).
- [Lineage in Hanas Catalog](../govern/lineage.md).
