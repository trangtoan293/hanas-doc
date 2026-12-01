---
title: Upload files
sidebar_label: Upload files
sidebar_position: 2
description: Upload a local file to your home space from SQL Studio, select its format, preview it, and save it as a physical dataset.
---

You can upload a local file to **Hanas Data Platform** and query it with SQL. This works well for reference files or one-off analysis, such as checking a list of transaction type codes.

## Prerequisites

:::note Requirements

An administrator must enable file uploads in the query engine. You need write access to your home space or the destination folder in that space.

:::

Prepare a file in a format the query engine can read. For text files, identify the column delimiter and check whether the first row contains names or data.

## Upload and preview

1. Open **SQL Studio** in **Hanas Console**.
2. In the **DATA** tree, find your home space. Its name starts with `@`.
3. Open the actions menu for the home space or the destination folder.
4. Select **Upload file**.
5. Drop the file in the upload area or select **browse** to open your file picker.
6. Check **Name**. The Console suggests the filename without the extension. Choose another name if the destination folder already contains a dataset with that name.
7. Select **Next** to stage the file.
8. Choose the appropriate **Format**. If you change an option, wait for the preview to refresh, then check the column names and count.
9. Select **Save** to create a physical dataset in the selected folder.

After saving, locate the dataset in the **DATA** tree. Open a query against it to check the saved data. If you need to reuse a column selection or filter, save the query as a view in a [workspace](../query/spaces-and-views.md).

## Choose a format

| Format | Options to check |
|---|---|
| **Text (delimited)** | **Column Delimiter**, **Quote**, **Escape**, **Line Delimiter**, and **Comment**. Use **Extract Column Names** if the first row contains column names. You can skip the first row or trim whitespace from column names. |
| **JSON** | The dialog offers no additional settings. |
| **Parquet** | The dialog offers **Ignore Other File Formats**. For an individual file, verify that you selected Parquet as its format. |
| **Excel**, **XLS** | Set **Sheet Name** to read a specific sheet. Review **Extract Column Names** and **Expand Merged Cells**. |

For example, for a TSV with a header, choose **Text (delimited)**, set **Column Delimiter** to **Tab**, and enable **Extract Column Names**. Compare the preview's column names and count with the original file. If a quoted value contains a delimiter, verify that the columns after it still line up.

:::caution Current limitations

**Upload file** in the **DATA** tree handles individual files in a home space. For directories containing Iceberg or Delta Lake tables, connect the storage through [Connections](./data-sources.md). For large files, uploads depend on the environment's request size and staging storage limits.

:::

## Troubleshooting

| Symptom | Resolution |
|---|---|
| **Upload file** is missing | Open the menu for your home space or a folder within it. The menu for an existing dataset offers different actions. |
| Upload is rejected | Check the filename and extension, and confirm that your administrator has enabled uploads. |
| Each row appears in a single column | Set **Column Delimiter** to the delimiter used in the file. |
| Column names appear in a data row | Enable **Extract Column Names** if the row is a header, then check the preview again. |
| Save reports a duplicate name | Go back to the file selection step and choose a different **Name**. |
| A large file fails to upload | Put the file in object storage and access it through **Connections**. |

## Next steps

- [SQL Studio](../query/sql-studio.md)
- [Workspaces, folders, and views](../query/spaces-and-views.md)
- [Direct query data sources](./data-sources.md)
