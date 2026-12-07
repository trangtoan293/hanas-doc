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
3. Set initial sharing. The form defaults to **Everyone with a dbt role: edit**. Choose **Only me** or **Everyone with a dbt role: view** to restrict access.
4. Select **Create project**, then check the connection and target before running dbt.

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

The top bar shows the project, Git branch, and target. The file tree and **Source Control** are on the left. The editor offers **Preview**, **Compile**, **Run**, and **Args** for a model. See the results in **Query**, **Compiled SQL**, or **Terminal**. If someone else holds the edit session, the IDE opens in read-only mode.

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

The `dev` target uses the project connection. A `dbt-admin` manages connections, attaches the project connection, configures additional targets, and can regenerate `profiles.yml`. Federated Query administration does not grant the dbt admin role.

:::note Requirements

The platform Federated Query connection uses the caller's identity. In PAT mode, Hanas Console obtains a per-user PAT from your signed-in session when you open dbt Studio. In token exchange mode, the runner uses the Keycloak flow. Scheduled runs use the schedule creator's identity and the deployment's authentication requirements.

:::

A **Compute Engine (Spark)** target runs commands that need a warehouse in a Spark driver. **Compile**, **Preview**, and docs generation wait for a Spark session. The first operation may wait for resources. See [Compute](compute.md) for namespaces and execution behavior.

### Where tables go

Under **Project settings** → **General** → **Where tables go**, users with edit access select a Federated Query target, the Lakehouse source, and a **Folder**, then select **Save location**. The line above the editor shows the destination for the selected target.

Table, incremental, seed, and snapshot outputs use a storage location such as `<source>.<folder>`. A model's schema, when set, is appended according to the adapter's rules. Views use the connection's space. A model's `database` setting does not change the table storage location.

The location falls back from the target to the project if they use the same connection, then to the connection. The final default is shared `$scratch`, where identically named models may overwrite each other. New projects on a platform connection with a configured Lakehouse receive their own folder. When the project manages its own `profiles.yml`, that profile controls the destination. Studio-managed profiles carry the `# managed-by: dbt-studio` marker.

## Work with Git

1. Open **Source Control**, review the diff, and stage the files for one change.
2. Enter a message and select **Commit**.
3. Sync the branch from the remote before selecting **Push** if the remote has newer commits. Resolve conflicts, stage the resolved files, and finish the merge.

Git PATs and SSH keys are stored per user and project. Only a `dbt-admin` can initialize Git or change the configured remote. Git operations that modify the project require edit access and an edit session.

## Troubleshooting

| Symptom | What to check |
|---|---|
| The IDE is read-only | Check your role, project access, and the edit-session message. |
| Compile cannot resolve a source or ref | Check the declared names and installed packages. |
| Changing the table location has no effect | Check the target, whether Studio manages the profile, and the fully qualified table name after the next run. |

## Next steps

- [Run, test, and schedule dbt](dbt-runs.md).
- [Modeling standards](modeling-standards.md).
- [Lineage in Hanas Catalog](../govern/lineage.md).
