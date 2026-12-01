---
title: Glossary, tags, and ownership
sidebar_label: Glossary, tags, and ownership
sidebar_position: 3
description: Build a glossary, manage tags, and assign owners for data assets in Hanas Catalog.
---

Data stewards and owners can use Hanas Catalog in Hanas Data Platform to define terms, classify assets, and identify who is responsible. This information helps users assess datasets in search results and on the details page.

## Concepts

| Component | Purpose |
|---|---|
| Term | A defined business term, such as “Individual customer”. |
| Term group | A folder that organizes terms by business domain or classification level. |
| Related terms | Relationships that explain the meaning or structure of terms. |
| Tag | A label that helps users filter by domain, data tier, or sensitivity. |
| Owner | A person or group responsible for an asset. |

## Requirements

:::note Requirements

The deployment must enable the Data Governance module. Viewers can read metadata. You need editor access to manage glossaries, tags, and ownership on assets you can view. See [Data access control](access-control.md).

:::

## Build a glossary

1. Open **Data Governance** in Hanas Console and select **Glossary**.
2. Select **Create Term Group** to create a group for a business domain such as “Customer”.
3. Select **Create Glossary Term** to create a term with a name, definition, and parent group.
4. Open **Related Terms** to add relationships to other terms.
5. Open **Related Assets** to see datasets that carry the term or to update the asset list.

Use **Contains** when one concept includes another, and **Inherits** when a concept is a specific kind of another concept. The reverse relationship appears as **Contained by** or **Inherited by**.

You can rename a term, move it to another group, or delete it. A group must be empty before you can delete it. Within a parent group, term names must be unique among terms and child group names must be unique among groups, regardless of case. The creation dialog limits names to 100 characters.

## Manage tags

1. Open **Data Governance** and select **Tags**.
2. Select **Create Tag** to enter a name and description and choose a color. You can add an owner to the tag definition.
3. Select **Edit** on the tag's row to update its name, description, or color.
4. Open **Applied to** to see how many assets carry the tag and go to the filtered results.

The dialog limits tag names to 100 characters. For a new tag, choose a name without commas or parentheses so the name can serve as its identifier.

:::caution Current limitations

Deleting a tag definition removes it from the assets and columns that carry it, including those outside your view permissions. Counts in **Applied to** reflect the assets you can see.

:::

## Apply to assets

Use the summary panel on the details page to apply a dataset-level tag, term, or owner. To apply a tag or term to a column, open **Columns** and select the column. After applying it, use **Tag**, **Glossary Term**, or **Owner** when searching for related datasets.

The available owner types include **Technical Owner**, **Business Owner**, **Data Steward**, and **None**. Choose the type that fits the responsibilities of the person or group you assign.

When a target table and its dbt model are linked, Console prefers to save dataset-level tags and terms to the non-dbt table record when it can identify it. This helps preserve labels added by users across dbt source runs.

## Organization example

| Type | Retail banking example |
|---|---|
| Term group | “Customer”, “Account”, “Transaction”. |
| Term | “Individual customer”, “Available balance”. |
| Tag | `pii` for columns with personal information, `gold` for datasets in the analytics serving layer. |
| Owner | The group responsible for customer data. |

## Limitations

Tags and terms describe assets. To control who can view the data, configure object permissions or policies in the query engine. See [Data access control](access-control.md).

## Next steps

- [Search and discover data assets](catalog.md)
- [Lineage](lineage.md)
- [Data access control](access-control.md)
