---
title: Configure AI models for Kapas
sidebar_label: AI models
sidebar_position: 8
description: Declare providers and models for Kapas, use OpenAI-compatible or on-prem endpoints, the main environment variables, and recommendations.
---

Use this page to configure a language model for Kapas in Hanas Data Platform.

## Concepts

- **Provider**: where a model is served (endpoint, API key).
- **Model**: a specific model from a provider.
- **Active model**: the model Kapas currently uses to answer.

Kapas supports many built-in providers (OpenAI and compatible APIs, Azure OpenAI, Anthropic, Gemini, DeepSeek, OpenRouter, and more) plus **custom OpenAI-compatible endpoints**. For self-hosted models, use vLLM, Ollama, LM Studio, or any server that speaks the OpenAI protocol.

When answering, Kapas selects a model in this order: the model named in the request, the agent's model, then the global default.

## Requirements

:::note Conditions

The deployment needs the `agent` module. To set a model through helmfile, use a Kapas installation managed by the installer.

:::

- Kapas administrator rights to change the global default model.
- An LLM endpoint reachable from the Kapas pod. `127.0.0.1` inside a pod is the pod itself, not your model server.
- API keys stored in a Secret, not in values.

## Setting a model at install time

The installer lets you declare a default model in the deployment file. Kapas uses it only when no model is active, so later admin choices are not overwritten.

```yaml
kapas:
  defaultModel:
    provider: openrouter          # a built-in provider id, or a custom name plus baseUrl
    model: "<MODEL_NAME>"
    baseUrl: ""                   # empty = the provider's default endpoint
```

Put the API key in the secret file, not the configuration file:

```yaml
kapas:
  defaultModelApiKey: "<MODEL_API_KEY>"
```

For an internal OpenAI-compatible gateway, point `baseUrl` at it:

```yaml
kapas:
  defaultModel:
    provider: internal
    model: "<MODEL_NAME>"
    baseUrl: "http://llm.internal.example:8000/v1"
```

## Configure through the UI

Manage providers and models in **Settings** > **Models** in Kapas.

1. Sign in to Kapas with an administrator account.
2. Open **Settings** > **Models**.
3. Pick a provider or add a custom **OpenAI-compatible** one. Enter the base URL and API key if required.
4. Use discovery and the connection check to list models and test connectivity.
5. Select the configured model as the active model.

## Initial configuration through environment variables

When no model is active, Kapas initialises a default provider and model from environment variables. Values saved in the UI are not overwritten on later restarts.

```yaml
# example: an OpenAI-compatible endpoint inside the network
env:
  QWENPAW_DEFAULT_PROVIDER: "<provider-id>"
  QWENPAW_DEFAULT_MODEL: "<model-name>"
  QWENPAW_DEFAULT_BASE_URL: "http://llm.internal.example:8000/v1"
  # API key goes in a Secret, never in values
  QWENPAW_DEFAULT_API_KEY: "<from secret>"
```

Both the provider and model variables are required to initialize an active model. For a custom provider, also set its base URL. The installer sets the startup variables from `kapas.defaultModel` and the key in the secrets file. For data integrations, check the query engine, Ontology, dbt, and Superset endpoints so Kapas calls the intended systems. See the [configuration reference](configuration.md).

## On-prem models

1. Run a model server inside the network (for example vLLM or Ollama).
2. Make sure the Kapas pod can resolve and reach that server.
3. Add an OpenAI-compatible provider with the internal base URL.
4. Test connectivity, then set it as the active model.

:::caution Current limitations

- A local model does not by itself keep traffic inside. For a fully internal deployment you also need internal embedding, tracing, and every integration URL.
- Hanas does not ship a model server; you provide it.
- The agent sandbox is off by default in the installer. See the execution scope and requirements in [Kapas safety](../kapas/safety.md).

:::

## Recommendations

- Choose models with stable tool calling; data agents call many tools in sequence.
- For sensitive data, prefer on-prem models or an approved provider.
- Set token budgets and request limits to match your user count; these are soft per-process limits.
- Record the model in use when reporting numbers, because the same question can produce different results across models.
- Re-test important business questions after every model change.

## Troubleshooting

| Symptom | Common cause | Fix |
|---|---|---|
| Connection check fails | The pod cannot reach the base URL | Use an address the pod can resolve; check NetworkPolicy. |
| Empty model list | The endpoint does not support listing | Enter the model name manually. |
| Agent does not call tools | The model lacks tool calling | Switch to a model that supports it. |
| Environment changes have no effect | An active model is saved | Change it in **Models**; variables apply only before an active model exists. |
| Chat reports no active model | Initialization did not run or configuration is incomplete. | Check Kapas logs, configure a default model, or select a model in **Models**. |

## Next

- [Configuration reference](configuration.md).
- [Authentication and SSO with Keycloak](identity.md).
- [Safety in Kapas](../kapas/safety.md).
