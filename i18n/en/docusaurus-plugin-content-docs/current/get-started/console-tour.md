---
title: Get to know Hanas Console
sidebar_label: Console tour
sidebar_position: 4
description: The areas of Hanas Console, when they appear, and how to use the shared navigation controls.
---

Hanas Console is the web interface for Hanas Data Platform. Use this page to find your work area, start a guided tour, and review failures for runs you can access.

## When menus appear

:::note Requirements

Console shows work areas based on the modules in your deployment, feature flags, and your permissions. If you follow a link to a module outside your deployment, Console displays a notice with a button to return to **Home**.

:::

| Area | Visibility requirements |
|---|---|
| **Data Governance** | The governance module is deployed and **Data Governance** is enabled in **Settings** › **System** › **Preferences**. The flag is off when it has yet to be configured. |
| **Connections**, **Ingestion Flows** | When SSO roles are known, requires `hanas-editor`, `hanas-admin` or Federated Query administrator access. **Ingestion Flows** also requires Ingestion. |
| **Table maintenance** | Requires the `maintenance` module. The service checks edit rights per table. |
| **Platform health** | Requires Federated Query administrator access or a [data engineering role](../operate/health-checks.md). |
| **Pipelines**, **dbt Studio**, **Compute Engine** | The corresponding module is deployed, **Develop** is on, and your account can access the development tools. |
| **Ontology** | The Ontology module is deployed and **AI Features** is on. If Console can determine roles from your SSO session, your account needs an Ontology role. |
| **Analytics** | The Analytics module is deployed. If Console can determine roles from your SSO session, your account needs an Analytics role. |
| **AI Agent** | The Kapas module is deployed and **AI Features** is on. Ontology permissions can limit the panel on specific screens. |
| **Overview**, **Engine**, **Settings** | An administrator account. |

The target service checks whether you can perform an action. For example, access to **SQL Studio** alone does not grant permission to create a view in a workspace.

## Main areas

The table lists groups and items in left sidebar order. Hover over an item or focus it with the keyboard to see its subitems, where available. Use the button on the edge of the sidebar to expand or collapse it. Console remembers your choice in the browser.

| Group | Item | What you can do |
|---|---|---|
| **Start** | **Home** | Review key figures, open shortcuts, and return to recent work. |
| **Data Integration** | **Connections** | Browse lakehouses, object storage, and databases. Select **New Source** to add a connection or open a source to browse tables. |
| **Data Integration** | **Data Governance** | Find assets in Hanas Catalog. Open **Glossary**, **Tags**, or **Metadata ingestion** if you can manage metadata collection. |
| **Data Integration** | **Ingestion Flows** | Choose a source and target lakehouse from **Connections**, create flows and track runs. |
| **Data Integration** | **Table maintenance** | Find tables needing [maintenance](../query/table-maintenance.md) and schedule compaction and snapshot cleanup. |
| **Data Integration** | **Pipelines** | Open the Pipeline list. The orchestration screens depend on the deployed engine. |
| **Semantics** | **Ontology** | Open **Explore**, **Dashboard**, **My requests**, or **Approval inbox**. **Workbench**, **Governance** and **Settings** depend on your role. |
| **Dev Tools** | **SQL Studio** | Write and run SQL, save views, and manage workspaces and folders from the data tree. |
| **Dev Tools** | **dbt Studio** | Open **Projects**, **Explore**, **Orchestrate** or **Quality** to develop models and track quality. |
| **Dev Tools** | **Compute Engine** | Work with PySpark projects, notebooks, Spark runs, and streaming jobs. |
| **Analytics** | **AI Agent** | Open Kapas to use available agents and tools. |
| **Analytics** | **Analytics** | Open Apache Superset to work with BI datasets, charts, and dashboards. |
| **Operations** | **Overview** | Review operations and the **Action Center**. |
| **Operations** | **Platform health** | [Monitor services](../operate/health-checks.md), failed runs and alerts. |
| **Operations** | **Engine** | Open **Monitor**, **Nodes**, **Engines**, **Queues**, **Routing** or **Reflections**. |
| **System** | **Settings** | Open the configuration cards. |

## Home and Overview

**Home** shows **My SQL queries (last 24 h)**, **Connected Sources**, and **Datasets Cataloged** when Data Governance is enabled. **My SQL queries (last 24 h)** counts your jobs from the past 24 hours. **Your Recent Activity** has three tabs: **All**, **Jobs**, and **Projects**. Use **My Jobs** to open query history filtered to your account.

When runs have unresolved failures from the past 24 hours, **Home** lists up to 5 items. Select an item to investigate or open the **Notifications** bell for more. See [Sharing and notifications](../govern/sharing.md).

Shortcuts include **New Connection**, **SQL Studio**, and **My Jobs**. **New Object Type**, **Analytics**, and **New Project** appear based on their respective module and visibility requirements.

Administrators open **Overview** in the **Operations** group to see platform health, the successful job count, node distribution, connections, and the **Action Center**. **Recent Jobs** links to job details. The job lists on **Home** and **Overview** filter out monitoring queries generated by Console itself.

## Settings

Open **Settings** to choose from four cards. Each card links to the configuration pages for its area.

| Card | Configuration pages |
|---|---|
| **User Administration** | **Users**, **Roles**, **Permissions** |
| **Integrations** | **BI Applications**, **External Tokens**, **AI Config** |
| **System** | **Preferences**, **Support**, and **Compute** when the Compute Engine module is deployed |
| **Custom** | **SQL Query Config** |

## Shared controls

- **Notifications**, next to your avatar, shows the latest failure for each job in the past 24 hours, within the run data loaded and your access rights. Sources include Ingestion, dbt, Compute, and Pipeline with the separate orchestration service. A failure can remain visible as recovered after a successful run. Administrators also see system health alerts.
- **AI Agent** opens the Kapas panel from the right edge. On object exploration screens with Ontology context, the button can be labeled **AI Assistant**.
- The help button next to the page title opens tours on supported screens, including Ingestion, Pipelines, dbt Studio, Compute Engine, and Ontology Workspace. Start the tour from that button.
- The account menu includes **Language**, **Access Tokens**, and **Sign out**. Changing the language updates labels and formats for numbers, dates, and times on screens that use Console's locale. Use **Access Tokens** to manage PATs for integrations.

## Next

- [Quickstart](quickstart.md)
- [Job history and query profiles](../query/jobs.md)
- [Data access control](../govern/access-control.md)
- [Ontology Dashboard](../ontology/dashboard.md)
