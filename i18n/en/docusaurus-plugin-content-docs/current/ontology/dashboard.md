---
title: Dashboards on ontology data (Preview)
sidebar_label: Dashboard (Preview)
sidebar_position: 9
description: Use Kapas to create components, arrange tiles, and connect filters on a personal dashboard for an ontology project.
---

**Dashboard** in Hanas Data Platform is a personal analytics page for an ontology project. Ask Kapas to build a table, chart, or diagram, then place components on the page and share filter parameters between them.

This feature is in **Preview**. The Console displays one personal dashboard per project. Dashboards and components belong to their creators and are scoped to the tenant and project.

:::note Requirements

Enable the Ontology module in the deployment. Creating or editing components through chat requires the AI Agent module, a Kapas service with an active model, and the **Ontology Dashboard** agent. Select a serving project, use the `ontology-viewer` role or higher, and confirm your read access in Federated Query.

:::

## Open the page and create a component

1. Open **Ontology** > **Dashboard** in Hanas Console.
2. Choose **Open dashboard** for a published project. The Console opens the project directly when only one project has an active deployment.
3. Choose **Edit**. This mode opens **Components** and the tile editing controls on the page.
4. Open the shared **AI Agent** panel and ask **Ontology Dashboard** to build a component. For example, request a table of accounts opened by month with a branch selector.
5. Find the saved component under **Components**. If the agent has yet to place it on the page, choose **Add to dashboard** or drag it onto the grid.

A component contains rendering code, declared libraries, and a main query when needed. A tile is a placement of that component on the page. Drag its title to reorder it, or change its size with **Tile width** and **Tile height**. The layout saves automatically. Choose **Done** to return to the full-page view.

### Edit and restore a component

1. In **Edit**, choose **Pick an element to comment on** on the tile you want to change.
2. Select the element to comment on. Press `Esc` to cancel the selection.
3. Complete the message in the AI panel and send it. The agent receives the selected element context and any tile runtime errors the page recorded.
4. To reuse earlier content, select the component in **Components**, open **Version history**, and choose **Restore this version**. Restoring creates a new version.

**Remove from dashboard** removes the tile from the layout. **Delete component** deletes the component and its version history after confirmation. Check the tiles on the page after deleting a component.

## Queries and shared tile parameters

| Mechanism | Behavior |
|---|---|
| Main query | A component can declare read-only SQL or an Ontology `list` or `aggregate` query. The runtime delivers results and parameters through `dashboard.onData`. |
| `dashboard.query` | A component asks the server for data on demand, for example to search, filter, or fetch the next page. It supports read-only SQL and Ontology `list` or `aggregate` queries. |
| `dashboard.setParam` | A tile sets a page parameter. The main query of each tile that declares that name receives the new value. |

For example, a branch table sets `branch` when you select a row. A chart that declares `branch` receives the value and filters account counts. Clear individual parameters at the top of the page or choose **Clear all**.

SQL runs under the viewer's identity. Federated Query applies grants, row access, and masking. The agent can use the ontology dictionary to identify tables, columns, and relationships for the SQL. If the SQL needs a business condition, check that the query includes it.

SQL accepts one statement beginning with `SELECT`, `WITH`, or `VALUES`. Use placeholders such as `{{branch}}` outside quotes. The following condition applies the filter when the parameter has a value.

```sql
WHERE ({{branch}} IS NULL OR branch_code = {{branch}})
```

### When results are truncated

For `dashboard.query` in a tile, SQL returns up to 200 rows by default and can request up to 500 rows. A `list` query is limited to 200 rows per call, and `aggregate` is limited to 500 groups.

When `truncated` is `true`, the component should warn that results may be incomplete. For `list`, this means another page is available through `next_cursor`. For `aggregate`, the group count reached its limit. Ask the agent to display this note and calculate totals or ratios in a separate query over the full data.

A tile may call at most 10 queries in 10 seconds, and each call waits up to 30 seconds; beyond that a tile gets an error instead of hanging.

## External actions on tiles (Preview)

A component can declare actions for `dashboard.action`. The Console checks the action name against the component’s declarations. This is separate from `dashboard.query`, which only reads data under the viewer’s identity.

:::note Requirements

Ontology needs the writeback service to check access when saving a component that declares actions. This Console release disables external action execution on tiles. For a display-only component, omit action declarations. See [Actions and change requests](actions.md).

:::

## Isolation and libraries

Component code runs in a sandboxed iframe with an isolated origin. Its content policy blocks normal network connections from the tile. The Console supplies results through the tile runtime API after verifying the iframe document. If the iframe navigates away, the Console disables the tile when it detects the navigation.

Each component can declare up to 8 of the 15 bundled libraries.

| Purpose | Libraries |
|---|---|
| Charts | `d3`, `echarts`, `chartjs`, `vega`, `plotly`, `plot`, `apexcharts` |
| Diagrams and tables | `cytoscape`, `mermaid`, `tabulator` |
| Interface and data utilities | `react`, `tailwind`, `lucide`, `dayjs`, `lodash` |

:::caution Current limitations

Personal dashboards have no component sharing or approval workflow. Tile queries are read-only. Page parameters support interactions in the current viewing session.

:::

## Troubleshooting

| Symptom | Resolution |
|---|---|
| A project cannot open | Check its active deployment and your Ontology role. |
| Chat cannot create a component | Check the Kapas service, active model, and **Ontology Dashboard** agent. |
| A tile shows a data or rendering error | Send the tile name through the AI panel. The page supplies recorded errors for the agent to inspect. |
| Selecting one tile does not filter another | Check that the emitted parameter name matches the receiving tile's declaration. |
| A figure reflects only the first rows | Ask for a truncation note and a separate aggregate query for the figure. |

## Next steps

- [Explore objects](explore.md) to inspect records and relationships.
- [Metrics](metrics.md) to review business indicator definitions.
- [Kapas AI](../kapas/index.md) to learn how to use agents.
