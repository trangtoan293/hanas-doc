---
title: Metrics
sidebar_label: Metrics
sidebar_position: 4
description: Define simple and advanced metrics, period comparisons, derived additivity, time semantics, and where metrics appear in Explore.
---

A metric is a business indicator with a name, description, unit, and execution configuration, for example total outstanding balance or the non-performing loan ratio. This page is for ontology authors defining standard indicators and for users who want to understand the figures shown.

Metrics are an optional step in [Ontology Workspace](workspace.md). An object type can be released without any metric.

## Metric kinds

In the manifest, a metric declares `kind` as `simple` or `advanced`.

| Kind | Structure | Example |
|---|---|---|
| `simple` | One aggregate over a source table column: count, sum, average, minimum, maximum, or distinct count. | Total balance of deposit accounts. |
| `advanced` | An ANSI SQL expression over the configured columns, or a period comparison. | Loans in group 3 or worse divided by total outstanding. |

The older `ratio` and `derived` kinds still load but become `advanced`, because they used to create two definitions of the same metric with only one in effect. The expression is now the single source of truth.

For a **period comparison**, the expression must have the form `X / LAG(X) OVER (PARTITION BY … ORDER BY <time column>) - 1`. The system accepts only that shape and requires a time policy.

## Additivity

Additivity says whether a metric can be summed along a grouping dimension. It is **derived by the system**, not an authored field: a new manifest ignores authored `additivity`, `time_aggregation`, and `time_dimension`, because those values disagreed with the execution configuration for most metrics.

| Value | Meaning |
|---|---|
| `additive` | Summable across business dimensions, for example total balance by branch. |
| `semi_additive` | Summable across business dimensions but not over time; take the last, first, or average value. |
| `non_additive` | Not summable, for example averages, distinct counts, and ratios. |

At compile time, plain count, sum, min, max, and conditional aggregates are classed as additive across dimensions. Average, distinct count, arithmetic, period comparisons, and ratios are non-additive. When the time policy pins a point in time (`latest`, `selected_date`, `period_end`), the additive group becomes semi-additive with a `last` time aggregation.

Do not add overlapping windows such as MTD and YTD, and do not treat min or max as summable.

## Time semantics

A metric has its own time configuration, separate from the object type's date policy.

| `as_of_policy` | How data is chosen |
|---|---|
| `latest` | The latest snapshot. |
| `selected_date` | The snapshot for the date the user chose; requires a date. |
| `period_end` | The snapshot not after the requested date, or the latest when no date is chosen. |
| `wtd`, `mtd`, `qtd`, `ytd`, `itd` | The range from the start of the week, month, quarter, year, or up to the chosen date. |

With no date, cumulative policies add no range filter. A metric can also configure a `growth_rate` comparison with `previous_snapshot` and `partition_by`.

## Execution configuration

A metric's execution has these settings.

1. Choose one or more source tables. The first table anchors the calculation; columns of later tables must be qualified with the table name.
2. Choose the calculation grouping columns (`source_grain`) and the result grain columns (`result_grain`) when they differ.
3. Choose `direct` or `aggregate_then_join`.
4. Declare which fields may inherit filters from the context. A metric does not take every list filter automatically.
5. Choose the time dimension and the `as_of_policy`.
6. Choose the execution mode: **Required** (formula errors block publish), **Optional** (skip when the formula has errors), or **Definition only** (catalog only).

Each metric also declares the dimensions it can be broken down by and the time grains it accepts. A dimension naming a column missing from the source table is dropped with a warning, not a failed metric.

## Creating a metric

1. Open a project with **Open Build**, then open **Metrics**.
2. Choose **Add metric** and enter the technical name, display name, description, and unit.
3. Choose the metric kind and define the formula: use the formula builder for aggregates, or switch to **Advanced SQL** to write an expression.
4. In **Source & display placement**, choose the source tables, calculation grouping, time policy, and display location.
5. Choose **Validate**, then open **Preview calculation** to read the calculation steps and check results.
6. Save the metric to the draft and continue to the **Check & publish** page to submit for approval or publish.

In the Project IDE, metrics the agent drafts live in `.agent/metrics.yaml`. Open that file to see the request list, choose **Build** to have the agent draft, check, and write each metric into `metrics/`. **Stop** keeps metrics already built and drops the one in progress.

## Status and display placement

A metric that does not compile into an execution plan has the `catalog_only` status: it appears in the catalog but computes no value. Only an `executable` metric computes values.

**Placement** decides where a metric appears: the record list or the record detail page, with inherited filters and display behaviour. Users see metrics in [Explore objects](explore.md).

The **Shared settings** section of Metrics applies a default close-of-business date and a shared metric order to every display table. Leaving the close date empty makes the metric use the latest available date.

Applications call an aggregate metric or a single record's metric through the [Ontology API](../develop/ontology-api.md), or use a named metric in the [Query DSL](../develop/ontology-query-dsl.md).

## Limitations

:::caution Current limitations

- Dimensions only draw on columns of the metric's own source table; dimensions through a join or a hierarchy are not modelled yet.
- When dividing, wrap the denominator in `NULLIF` yourself in an advanced expression if it can be zero.
- A metric that cannot run still appears in the catalog with a reason; it does not repair its own formula.

:::

## Troubleshooting

| Symptom | Resolution |
|---|---|
| Metric is in the catalog but has no value | Check the `catalog_only` status and the execution mode; fix errors in the calculation preview. |
| Totals over time are wrong | Check the derived additivity and the `as_of_policy`; never sum snapshots across days. |
| List filters do not affect the metric | Declare the inherited filter fields in the context. |
| An advanced formula does not compile | Compare the columns with the source table; use only the supported aggregates, arithmetic, and comparisons. |
| A period comparison is rejected | Write the exact `X / LAG(X) OVER (…) - 1` shape and declare the time column. |
| A dimension is dropped | The dimension column is missing from the source table; pick another column or fix the source. |

## Next steps

- [Data mapping](mapping.md) for datasets and keys.
- [Explore objects](explore.md) to see metrics on a record.
- [Dashboard on ontology data](dashboard.md) to put a metric on an analysis page.
- [Ontology governance](governance.md) for release.