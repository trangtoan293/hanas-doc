---
title: Map the ontology to data
sidebar_label: Data mapping
sidebar_position: 3
description: Map object types, properties, and link types to datasets, keys, and join conditions; use automap, Mapping Studio, and the mapping agent to speed up the work.
---

In Hanas Data Platform, mapping links the business model to tables or views in the query engine. This page is for ontology authors turning a concept into a queryable object type with properties and relationships.

There are two doors into the same draft: the **Connect data** screen of Workbench with forms, and the **Mapping** tab of the Project IDE with a table-to-concept diagram.

## Concepts

| Component | Description |
|---|---|
| Dataset binding | The path of the table or view the object type reads records from. |
| Primary key | One or more columns that uniquely identify a record. |
| Property mapping | The source column for each property, with its type and capabilities. |
| Link mapping | One or more `source_field` and `target_field` column pairs used to join two object types. |
| Grain and date policy | How the dataset represents time: no date, a daily snapshot, or an effective range. |

A dataset binding must be a valid path in the query engine. For a multi-column key, the ontology stores the composite key and encodes values when used in the API, so you do not concatenate key parts in the application.

## Requirements

- The Ontology module is enabled.
- The `ontology-editor` or `ontology-admin` role in the workspace.
- A dataset that already exists in the query engine, with read permission to check its schema.
- A concept selected as needing a runtime. Vocabulary-only concepts need no mapping.

:::note Requirements

An entity that needs a runtime but lacks a dataset or primary key blocks release. Release validation reports the code and location for you to fix.

:::

## Steps in Workbench

### 1. Choose the data source

1. On a project card in **Ontology** > **Explore**, choose **Open Build**, then switch to **Connect data**.
2. Pick the concept to map from the object list on the left.
3. Choose a dataset from the catalog, source, schema, table, or view list.
4. Check the table path and any source filter condition.

A source suggestion is only a hint based on metadata. Confirm the grain: is one row one customer, or one customer on one day.

### 2. Map properties and keys

1. Bind each property to a source column and check its data type.
2. Choose the primary key. If one column is not unique, choose a composite key.
3. Set the title property so Explore shows a readable record name.
4. Turn on `searchable`, `filterable`, `sortable`, and `aggregatable` only when the data and usage need them.
5. Mark a column as skipped if you do not want it in the object type.

Capabilities decide which operations the [Query DSL](../develop/ontology-query-dsl.md) allows. The planner rejects a request that uses a property without the matching capability.

Review `searchable` and `filterable` after using an automated tool. Automap sets these capabilities to off for new columns. Select search columns based on how users need to run prefix queries.

### 3. Declare relationships

1. Choose the semantic relationship between two concepts, for example a customer owning accounts.
2. Choose the join column pairs. Add more pairs if the key includes several columns, such as customer ID and unit code.
3. Choose the cardinality and enter the forward and reverse labels.
4. Choose the display direction on the record graph if the model supports it.

The system does not guess joins. Ambiguous or invalid joins are reported in the mapping preview. Cardinality is only a declaration; it does not fix duplicate keys in the source.

### 4. Set the date policy

For a snapshot dataset, set the time column and use the `daily_snapshot` grain. The date policy has three values: `none`, `snapshot`, and `effective_range`.

| Date policy | Behaviour |
|---|---|
| `none` | No date filtering. |
| `snapshot` | Filter by the selected date; may use the latest date when none is selected. |
| `effective_range` | Select records whose effective range contains the selected date; requires a start and an end column. |

### 5. Preview and check

1. Run **mapping preview** to see compile diagnostics.
2. Preview the record list, a single record, and the draft's diagram.
3. Run **mapping analysis** to see coverage and the remaining suggestions.
4. Open **Check & publish** to validate the whole draft.

Preview reads data with your identity. Another user may see different results under different row access or masking in the query engine.

## The Mapping tab of the Project IDE

The **Mapping** tab splits the work into two steps.

### Step ① Choose concepts to map

This step decides which concepts get a table of their own; the choice is saved to the draft immediately. A concept card has a solid green border and ✓ when it needs mapping, a dashed border when it is vocabulary; a purple ring is a suggestion to turn on, an orange ring means it needs review.

**Scan for suggestions** counts codes on real data with no model involved. Hover a card to read the reason, then use **Enable N suggestions** to accept every confident suggestion at once.

### Step ② Map attributes

This step draws source tables on the left and concepts on the right; a line is a mapping. **Map N concepts with no table yet** runs the agent for concepts without a table. Select a concept to inspect its data checks, source table, properties ↔ columns, and key. A red connector means the agent sees a duplicate key; verify the grain before changing the key.

Choose **Advanced** to open **Mapping Studio** for that table. Studio has four steps: **Data source**, **Properties**, **Data relationships**, and **User experience**. Switching a step with unsaved changes asks first.

## Automap and the mapping agent

- **Map with AI** proposes and writes mappings to the draft. Automap keeps existing bindings where possible and can fill in missing properties or keys. Review the result after each run.
- The mapping agent handles issues for which it has supported operations. It proposes changes, then the server validates and applies valid items to the draft.

In the automap scope chooser, select the catalog and schema to read. Selecting all schemas broadens the scope within the chosen catalog.

:::note Requirements

Automap can use heuristics when the model is unavailable. Agent flows require the corresponding AI service and configuration. See [Ontology Workspace](workspace.md). You can use **Scan for suggestions** or map manually when AI is unavailable.

:::

## Limitations

:::caution Current limitations

- The `array_string` type is displayed but does not support search, filter, sort, or aggregate.
- The `hidden` flag only controls presentation. To block a column, use masking and grants in the query engine.
- A concept, business group, or shared property type does not create a dataset binding, link, or metric by itself.

:::

## Troubleshooting

| Symptom | Resolution |
|---|---|
| Publish reports a missing dataset or key | Finish the binding and primary key for the runtime entity, or move the concept back to vocabulary. |
| Record counts multiply after enabling a link | Check that the join columns are unique on the target side; add columns to the join key. |
| Preview shows no records | Check read permission, the date filter, and the dataset path. |
| A property cannot be used for filtering | Turn on `filterable` and validate the draft again. |
| The agent reports a duplicate key | Move to a composite key or pick another column; the mapping panel names the duplicate column. |
| Switching a Mapping Studio step asks first | The current step has unsaved changes; save or discard them before switching. |

## Next steps

- Add indicators in [Metrics](metrics.md).
- Check the results in [Explore objects](explore.md).
- Release following [Ontology governance](governance.md).
