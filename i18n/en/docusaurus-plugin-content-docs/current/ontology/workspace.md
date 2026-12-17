---
title: 'Ontology Workspace: design and publish'
sidebar_label: Ontology Workspace
sidebar_position: 2
description: Author concepts, review mappings, and publish an ontology from Workbench or the Project IDE.
---

In Hanas Data Platform, authors design business models in Ontology Workspace, and admins release them to the runtime. **Workbench** provides forms, while the **Project IDE** provides a YAML file tree and an editor for the same workspace.

:::note Requirements

Enable the Ontology module in the deployment. The `ontology-editor` or `ontology-admin` role lets you author drafts and open the IDE. Creating a project, publishing, rolling back, and activating deployments require `ontology-admin`. Previewing records also requires read access to the dataset in Federated Query.

:::

## Author a draft in Workbench

1. Open **Ontology** > **Explore** in Hanas Console.
2. Find the project in **Explore projects**. If the Console opens a published project directly, choose **All projects**.
3. Choose **Open Build** on the project card. Admins can choose **Create project** to start a new project.
4. Start with a blank draft, use an industry template, import a YAML or JSON document, or review assistant suggestions if AI is configured.
5. In **Objects & business relationships**, define concepts, identities, and relationships. Mark the concepts that need to serve records.
6. In **Connect data**, choose datasets, map columns, set primary keys, and configure joins. See [Data mapping](mapping.md).
7. In **Metrics**, define indicators if the model needs aggregate values.

Metadata used to suggest concepts does not become a dataset binding. Check the properties, keys, and relationships before accepting suggestions into the draft. Preview records under your own identity to review grain, joins, and snapshot dates.

If you have edit access and several workspaces, use **Current project** to switch to another workspace’s overview. **Viewing published version** means the project is live and has no draft. Select **Create new change** to start a draft from that version.

To import a configuration package, select **Import a configuration file**. On **Import & Export**, [reconcile resources](governance.md) before applying them to the draft.

## Work in the Project IDE

Choose **Open IDE** on the project card. In Workbench, **Open IDE** also appears on the workspace overview when you have edit access and the draft is outside approval review.

| Area | Action |
|---|---|
| Explorer | Open `init.yaml` or files under `concepts/`, `relationships/`, `mappings/`, `metrics/`, `value_types/`, or `.agent/`. |
| **Concept** | Follow the step bar and inspect the concept canvas. |
| **Mapping** | Choose concepts to map, then configure tables, columns, and keys. |
| Editor | Edit YAML or use the visual form when the file supports it. |
| **Problems** | Open an issue with a file location and review the error or warning on that line. |

The **Actions** menu offers **Validate**, **Compile**, **Graph**, **Download zip**, **Import**, and **Publish**. The save button in the header saves modified files. Use `Ctrl/Cmd+S` to save the active tab.

:::caution Current limitations

**Import** in the IDE replaces all draft files and `init.yaml` with the contents of the ZIP after you confirm. Use the staged import in Workbench when you need to reconcile resources individually.

:::

### Follow the concept-building pipeline

1. Choose tables in `init.yaml` and save the file.
2. Open **Concept** and choose **Ask the agent to help**.
3. Follow **Read tables**, then choose **Review profile** to open `.agent/profile.yaml` and confirm the structure.
4. When the step bar shows **Start agent**, enter instructions for building the concepts.
5. Review **Find table relationships**, **Build concepts**, and **Mapping**. Select a checkpoint in **Build concepts** to inspect changes and highlight the related concepts.

**Stop now** stops a running job in any phase. **Pause** stops at a checkpoint during the concept-building phase. Choose **Continue** to resume or **Retry** after a failed step. If the table list changed, use **New run** or the option to run with the new `init.yaml`. A new run keeps existing draft concepts.

### Arrange the canvas and inspect issues

On the **Concept** tab, use **Arrange by** to switch between **Table kind** and **Business group**. Group layout requires at least one business group. A concept in multiple groups appears in the first group in display order, with a count of the others. Ungrouped concepts appear under **Other**. Select a concept to inspect its properties and key. When deleting a concept, review the associated resources before confirming.

**Validate** checks the draft, and **Compile** checks it against the source schema. The editor underlines issues with file locations, and the Explorer counts them by file. The editor also detects YAML syntax errors after you stop typing. Select an issue in **Problems** to go to the affected file and line. For a draft-wide change such as removal of a live resource, use **Version history** to compare the draft with the serving revision.

## Publish the ontology

1. Save the draft and fix errors. In Workbench, open **Check & publish**, choose **Check draft**, and review **Changes on publish**. In the IDE, choose **Actions** > **Publish**.
2. Review the changes against the serving revision. In the IDE, if removing live datasets, fields, or relationships is the only blocker, an admin can acknowledge the listed resources and publish.
3. As an editor, choose **Submit for approval** in Workbench or **Send for approval** in the IDE. A draft awaiting approval is read-only. The submitter or an admin can withdraw it.
4. As an admin, publish the valid draft and check that its deployment becomes active. If the checksum changed, reload the preview and review the changes again.

## Ontology Assistant and guidance

:::note Requirements

Ontology Assistant requires the AI Agent module, a Kapas service with an active model, and integration with Ontology. The concept-building pipeline requires its own LLM configuration. You can still author a draft manually.

:::

**Ontology Assistant** is in the AI panel on the right of the IDE. When you switch workspaces, the IDE opens a separate chat. History lists only chats for the current workspace. You can ask the agent to read or edit draft files, validate the model, and use read-only SQL to check keys or joins. Review agent edits before publishing.

Paste up to four images into one message. The Console scales down large images before sending them. Stopping a chat response leaves server jobs running. Use **Stop now** on the pipeline step bar or **Stop** on the metric build screen to stop the corresponding job.

The **?** button opens **User guide**. Choose **Whole tour** or a section such as **Concept**, **Mapping**, or **Ontology Assistant**. The tour runs on demand and uses view controls. **File schema** opens the YAML schema reference.

## AI settings

An admin opens **Ontology** > **Settings** > **AI configuration**. In the pipeline LLM group, open **Provider**. Choose **DeepSeek** to use the provider endpoint or **OpenAI-compatible** to enter a **Base URL**. Enter the **Model** and **API key**, choose **Save configuration**, then **Test connection**.

Settings saved on this page override deployment values and take effect through the service's configuration refresh. Use **Restore env** to clear the override for the corresponding field.

## Next steps

- [Data mapping](mapping.md) for datasets, keys, and joins.
- [Metrics](metrics.md) for formulas and display placement.
- [Dashboard on ontology data](dashboard.md) to build an analysis page on published data.
- [Ontology governance](governance.md) for approvals, deployments, and rollback.
