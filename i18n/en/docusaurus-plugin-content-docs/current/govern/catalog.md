---
title: Search and discover data assets
sidebar_label: Catalog
sidebar_position: 1
description: Search and filter data assets and read the dataset details page in Hanas Catalog.
---

This page shows you how to find a dataset in Hanas Catalog in Hanas Data Platform and read its schema, descriptions, ownership, lineage, and quality results. Data stewards and analysts can use the details page to identify a suitable dataset before querying it.

## Requirements

:::note Requirements

The deployment must enable the Data Governance module. Signed-in users can search at the viewer level. Results depend on the metadata collected and your access to the assets. Editing metadata requires the editor level. See [Data access control](access-control.md).

:::

## Search and filter

1. Open **Data Governance** from the Hanas Console sidebar to go to metadata search.
2. Enter an asset name, part of a path, or a descriptive keyword in the search box.
3. Narrow the results using filters such as **Type**, **Platform**, **Glossary Term**, **Tag**, **Owner**, or **Environment**.
4. Open **More** if the filter row has additional entries. Use **Add filter** to find filters such as **Column Name** or **Description**.
5. Use **Sort by** to order results by relevance or name.
6. Select a result to open its details page.

Keyword search supports prefix matching on individual words, combined with AND in the text index. Search can also match the full phrase within a name or qualified path. If you know where an asset lives, use the left-hand browse panel to open its platform, instance, or container.

The available list filters depend on the results and indexed metadata. An applied filter can remain visible even when the current results have no matching values for that field. Check the active filters if a familiar keyword returns fewer results than expected.

:::caution Current limitations

Results contain assets already collected in Hanas Catalog that you have permission to view. A new table appears once the catalog collects it through a full run or an event-driven refresh. See [Metadata ingestion](metadata-ingestion.md).

:::

## Dataset details page

The available tabs and their contents depend on the asset type and on the metadata the catalog has collected.

| Area | Content |
|---|---|
| **Columns** | Column names, data types, descriptions, tags, and terms. Select a column to open its detail panel. |
| **View Definition** | The view definition or dbt model SQL, when the catalog has the corresponding metadata. |
| **Documentation** | A description and related documentation links. |
| **Lineage** | Upstream and downstream relationships. See [Lineage](lineage.md). |
| **Properties** | Dataset properties supplied by the source. |
| **Quality** | Assertions from the source and their result history, when available. |
| **Runs** | Jobs that produced this dataset, when the catalog has run records. |

The right-hand panel summarizes owners, tags, terms, and related information. When the catalog can link a dbt model to its target table, the page can show metadata from both records that you have permission to view.

### Edit metadata

Editors can update the dataset description in **Documentation** and edit column descriptions in the **Columns** detail panel. You can apply tags and terms to the dataset or individual columns, assign dataset owners, and add documentation links using `http://` or `https://`.

To update multiple descriptions, select **Import descriptions from CSV** on the search toolbar. The file requires the `dataset` and `description` columns. Add `column` for a column description or `platform_instance` to distinguish datasets with the same path. Review the preview and select **Save descriptions**. The catalog skips blank descriptions, overwrites changed descriptions, and blocks saving if a row has an error.

Admins can delete an entity from the catalog after reviewing the preview. The scope can include linked entities and assets within a container. The catalog blocks deletion when the scope includes assets outside the caller's view permissions.

### Assertions

Hanas Catalog displays collected assertions and their results, such as dbt test results. Use **Quality** to review assertion results and **Runs** to inspect the job that produced the dataset when run metadata is available.

## Troubleshooting

| Symptom | Common cause | Resolution |
|---|---|---|
| A dataset is missing | The dataset has yet to be collected or falls outside your access. | Check view permissions and ask an admin to review the relevant metadata source. |
| An edit action is missing | Your account has viewer access. | Check the Data Governance role in your current session. |
| A filter is missing | The current results have no values for that list filter. | Review active filters and open **More** or **Add filter**. |
| **Quality** or **Lineage** is empty | The catalog has yet to collect the corresponding metadata. | Check the ingestion report for the source. |
| Deletion is blocked | The scope includes an asset outside your view permissions. | Review the scope in the dialog before selecting another asset. |

## Next steps

- [Metadata ingestion](metadata-ingestion.md)
- [Glossary, tags, and ownership](glossary-and-tags.md)
- [Lineage](lineage.md)
