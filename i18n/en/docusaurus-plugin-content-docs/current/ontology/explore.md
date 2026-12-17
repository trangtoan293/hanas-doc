---
title: Explore objects
sidebar_label: Explore objects
sidebar_position: 5
description: Find object types, filter and search records, draw quick charts, view record details, relationships, business groups, and the record graph.
---

In Hanas Data Platform, **Explore** lets business users read published ontology data without writing SQL. This page covers finding objects, filtering lists, viewing details, and following relationships between records.

## Requirements

- The Ontology module is enabled.
- The `ontology-viewer` role or above, and read permission on the data in Federated Query.
- A workspace with an active deployment; object types already mapped.
- When several workspaces are published, select the right workspace before browsing.

Explore runs queries with your identity. Federated Query's row access and masking still apply.

## Catalog

Open **Ontology** > **Explore**. The **Explore projects** page lists projects; each card shows **Published** (with a version) or **Not published**. Choose **Explore** on a published project card to see the object catalog.

When only one project is serving, the Console can go directly to its catalog. Choose **All projects** to see the list. Authors can use **Open Build** or **Open IDE**. Only admins see **Create project**.

Within a project, switch between **Catalog** and **Relationship graph**:

- **Catalog**: search by name, description, field, or metric; filter by **All**, **Objects**, or **By date**; read each object type card with a panel explaining fields, relationships, and metrics.
- **Relationship graph**: a type-level graph showing which object types link to each other. This is not the record graph.

Catalog search only filters metadata, not record text. The record search box lives inside each object type's list page.

## Record list

1. Pick an object type in the catalog and choose **View data**.
2. Type a keyword to search the `searchable` properties.
3. Add simple filters or switch to AND, OR, NOT condition groups.
4. Choose the sort column and the page size.
5. Use the first, previous, next, and last page buttons.

The record list uses keyset cursors for pagination. When you pick a relationship, the table adds columns from the linked records and lets you filter or sort by them.

Record search matches prefixes on searchable properties. Clear the keyword to return to the previous filters and sort.

:::note Requirements

An object type with `require_filter` does not open its list until a valid condition is set, to avoid scanning the whole dataset.

:::

### Facets and saved filters

The facet panel lists values of a dimension property with counts. Choose a value to add it as a filter.

Use **Saved filters** to save the query and view state privately or share it within the tenant. Opening the filter reruns the query from the first page with the opener's data permissions.

If an ontology change makes a saved query invalid, the filter is marked for review with a reason instead of keeping stale data.

## Quick charts

The **Quick charts** dialog offers these templates, chosen by the type and capabilities of properties.

| Chart | Use |
|---|---|
| Pie, bar | Distribution across one group. |
| Trend (area) | Trend by day, week, month, quarter, or year. |
| Histogram | Distribution of numbers by bucket. |
| Stacked | Distribution across two groups. |
| Scatter | Relationship between two measures. |

Aggregate charts use the current filters and can use the selected linked dataset. Scatter plots the records currently on the page; the histogram uses aggregate queries for bounds and bucket counts. Clicking a chart mark can add the matching filter when the property allows filtering.

## Record detail

Open a row to see the detail page: title and identity, a property summary, subtype badges, and the metrics [placed](metrics.md) on the detail page. You can submit a change request when the object type has an action with an approval workflow; see [Actions](actions.md).

For snapshot data, pick a date to see the record and metrics for that date. The system suggests the latest date with data.

## Relationships and linked records

The **360 Relationships** section lists the record's link types with forward and reverse labels. A self-link has two separate directions. Open a relationship to see the list below.

1. Open a relationship to see linked records.
2. Filter, search, or sort the list when the relationship configuration supports it.
3. Expand the section for following another relationship and select a second link to query records two hops away.

If the list is empty, check the declared link, join column pairs, and the record's snapshot date.

## Business groups on the record graph

After opening the record graph, find **Business groups** in the **360 Relationships** panel. It lists groups containing the concept that corresponds to the focused object type.

1. Select a group. The graph expands all member clusters reachable from the focused record at once. Each cluster fills in as its query completes.
2. Choose a cluster to inspect records found through mapped links between group members.
3. Choose **All links** to return to browsing by link type.

For example, a group can show a customer's deposit products through deposit accounts. The system uses a configured path when it applies. When several shortest paths qualify and none is selected, the graph uses one and shows a note. Check the notes when a member is unreachable or has been removed from the model.

## Record graph

Choose **Open relationship diagram** on the detail page to see the graph centred on the record, with relationship ports and neighbouring records.

- In **All links**, the graph uses each link's visibility and direction settings.
- Click to expand gradually; the system avoids repeating a record.
- Choose the forward or reverse direction, inspect a record, move the centre, and go back to a previous one.
- Choose a date or snapshot when the data has a date context.

The graph loads up to 8 neighbouring records per expansion and 20 records per related-list page. For a business group, each cluster draws up to 8 records. For a path with multiple links, the graph visits a limited set of intermediate records.

## Limitations

:::caution Current limitations

A business group can follow links hidden in **All links**. Its clusters show the results of a bounded traversal. The graph can draw fewer records than are related in the data.

:::

## Troubleshooting

| Symptom | Resolution |
|---|---|
| An object type is missing | Check the right workspace and that its deployment is serving. |
| The list asks for a filter | The object type has `require_filter`; add a condition. |
| The list is empty | Check read permission, filters, and the snapshot date. |
| A saved filter needs review | Reopen it and fix the query against the new definition. |
| A group member shows no records | Read the notes under the list: not reachable, no data on the date, or no longer in the workspace. |
| The graph does not initialise | The browser could not create WebGL; reload the graph area. |

## Next steps

- [Metrics](metrics.md) to understand the figures on a record.
- [Actions and change requests](actions.md).
- [Dashboard on ontology data](dashboard.md) to build your own analysis page.
- [Ontology Query DSL](../develop/ontology-query-dsl.md) to reproduce the same query through the API.
