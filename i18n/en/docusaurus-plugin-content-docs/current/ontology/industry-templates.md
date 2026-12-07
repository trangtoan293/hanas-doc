---
title: Banking industry ontology templates
sidebar_label: Banking templates
sidebar_position: 8
description: Use the banking ontology templates and template library to start a business model, then add mappings for your own data.
---

Industry ontology templates let you start from an existing business model instead of creating every concept from scratch. This page introduces the banking templates and how to use the template library in Hanas Data Platform.

## Available templates

| Template | Scope | Data mapping |
|---|---|---|
| `BankingVN` | Retail and operations banking. | Includes reference mappings for data mart datasets. |
| `BankingT24` | Core banking parameters and objects. | Authors add mappings for deployment data. |

:::note Requirements

Enable the Ontology module in the deployment. The picker lists active templates with a verified version. Records appear after you complete mappings and publish an active deployment.

:::

## Main object groups

The `BankingVN` template organizes objects by business domain.

| Group | Example objects |
|---|---|
| Customers and parties | `Customer`, `IndividualCustomer`, `CorporateCustomer`, `CustomerGroup`, `PartyRelationship` |
| Organization | `Branch`, `Employee`, `Company`, `BusinessDate` |
| Deposits and lending | `DepositAccount`, `DepositProduct`, `LoanAccount`, `LoanProduct`, `RepaymentSchedule` |
| Credit and collateral | `CreditFacility`, `CollateralAsset`, `Guarantee`, `NonPerformingLoan` |
| Payments and cards | `Transaction`, `Payment`, `Card`, `CardTransaction`, `StandingOrder` |
| FX and money market | `FxDeal`, `MoneyMarketDeal`, `FxPosition`, `RepoTransaction` |
| Accounting and reporting | `GlAccount`, `GlBalance`, `ProfitAndLoss`, `FinancialSummary` |
| Risk and compliance | `AssetClassification`, `LoanLossProvision`, `RiskWeightedAsset`, `RegulatoryRatio` |
| Daily summaries | `CustomerDailySummary`, `BranchDailySummary`, `LoanDailySummary` |

Subtypes such as individual customers or non-performing loans carry meaning in the model; compile and check the mapping to confirm the actual runtime.

The `BankingT24` template focuses on customers, the product architecture (product line, group, property, condition), accounts, lending, overdraft, trade finance, collateral, limits, and accounting.

:::caution Current limitations

The banking regulation content in the templates is a reference model. Hanas does not confirm its currency or legal compliance; check it against your organization's requirements.

:::

## Using the template library

The template library stores templates and versions for many workspaces to share. An admin manages it at **Ontology** > **Settings** > **Shared templates**.

1. Choose a seed from **Available templates**, or upload a YAML file. The system verifies a bundled seed automatically if it passes validation.
2. For uploaded YAML, use validate preview to check the content and save it as a version.
3. Publish a valid version so authors can select it. Admins can deprecate or restore a version according to the template's status.
4. In the workspace, choose **Use an industry template**, then select a verified template version to initialize the draft.
5. Complete the [mapping](mapping.md), check, then release following the [governance flow](governance.md).

The library records which workspace uses which version, so you can judge impact before changing or deleting a version. A template version is a resource separate from the serving deployment.

## Adoption tips

- Select only the concepts that need a runtime; keep the rest as vocabulary.
- Start with customers, accounts, and products, then expand.
- Use automap for a first pass, then check keys and joins by hand.
- Review the searchable and filterable columns after mapping.
- Keep API concept names unchanged so later template updates are easy to compare.

## Troubleshooting

| Symptom | Resolution |
|---|---|
| The template picker is empty | No verified template exists; an admin imports a seed or uploads YAML. |
| A version cannot be verified | Read the version's issue list; only a valid version can be verified. |
| Cannot delete a template | Archive the template first. If a workspace still references a version, keep the template archived. |
| The template changed after a draft was created | The existing draft keeps its own content. Review the new version before applying changes to the draft. |

## Next steps

- [Data mapping](mapping.md) for your datasets.
- [Ontology Workspace](workspace.md) for the authoring flow.
- [Ontology governance](governance.md) for import, export, and release.
