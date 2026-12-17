---
title: Get Started with Hanas Data Platform
sidebar_label: Get started
sidebar_position: 0
description: A learning path for Hanas Data Platform and your first query from Hanas Console.
---

Hanas Data Platform supports multiple roles working together on enterprise data. This section helps you understand the platform structure, choose tools, and complete your first workflow.

Hanas Console shows work areas based on the installed modules, feature flags, and your access. If you have an account and sample source, start with the quickstart. If you are preparing a deployment or integration, read the architecture and key concepts first.

## Pages in this section

| Page | Content | Suited for |
|---|---|---|
| [What is Hanas Data Platform](introduction.md) | Role, components, modules, and deployment model of the platform | Everyone |
| [Platform architecture](architecture.md) | Layers, data flows, and the identity used to run queries | Architects, engineers, administrators |
| [Key concepts](concepts.md) | Distinguishes common concepts across products | Everyone |
| [Get to know Hanas Console](console-tour.md) | Menus, work areas, and display conditions | Console users |
| [Quickstart](quickstart.md) | Sign in, add a source, run SQL, and save a view | Analysts, data engineers |

## Hands-on path

```mermaid
flowchart LR
    A["Sign in"] --> B["Connect a source"]
    B --> C["Query with SQL"]
    C --> D["Save a view"]
    D -. "Optional" .-> E["Reflection"]
    D -. "Optional" .-> F["Analytics or Kapas"]
```

The quickstart uses sample data prepared by the deployment team. Reflections are a Federated Query feature and require the appropriate permissions. Analytics and Kapas also require their respective modules.

After loading data, use [Table Maintenance](../query/table-maintenance.md) to check small files and snapshot schedules if the module is available. If a run fails and you have monitoring access, compare its timing with service load in [Platform health](../operate/health-checks.md).

## Before you begin

You need the Hanas Console address, an account, and the data scope you are authorized to use. To add a source or save a view, you also need permissions in Federated Query and on the destination location.

:::tip

If you only need to analyze data that is already prepared, you can use existing sources and views. Confirm the dataset path, column descriptions, and the data owner before you use it.

:::

## Next

- [Learn about the platform](introduction.md).
- [Complete the quickstart](quickstart.md).
- [Look up terms](../reference/glossary.md).
