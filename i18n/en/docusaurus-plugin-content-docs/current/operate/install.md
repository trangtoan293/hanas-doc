---
title: Install with helmfile
sidebar_label: Install
sidebar_position: 3
description: "Install Hanas Data Platform on Kubernetes with helmfile, choose modules, prepare secrets, apply, create gateway routes, and verify."
---

Use this guide to install Hanas Data Platform on Kubernetes with the helmfile package. Prepare the cluster using [System requirements](requirements.md) and choose an access method using [API gateway and domains](gateway.md).

## Prerequisites

- The operator machine needs kubeconfig, permissions to create the selected resources, Helm, helmfile, Python 3, and kubectl. Install helm-diff to run `diff` or `apply`.
- The cluster needs a StorageClass that provisions PVCs dynamically. Nodes must be able to pull the deployment images.
- Prepare hostnames, gateway access, and TLS for your site. The installer can configure an existing APISIX gateway or run nginx on a node.
- Prepare Federated Query license and any external credentials your configuration requires. See the [configuration reference](configuration.md).

## Installation steps

### 1. Choose a deployment configuration

Run commands from the installer root. Check your context and StorageClass before creating or changing resources.

```bash
kubectl config current-context
kubectl get nodes
kubectl get storageclass
cp environments/deployments/example.yaml environments/deployments/acme.yaml
```

Use lowercase letters, digits, and hyphens in deployment names, starting with a letter or digit. Edit the new file:

- Select `modules` and infrastructure features. The `lite` profile enables Hanas Catalog, Ontology, Kapas, Analytics, and dbt Studio. Use it as a starting point for a deployment without Compute, Ingestion, and Pipeline.
- Set `hosts`, `scheme`, `gatewayIP`, and the `apisix` or `edge` block for your access method. Create DNS records or configure hosts on the test machine.
- Select `storageClass`. If installing Federated Query locally with MinIO disabled, configure existing object storage. On a shared cluster, check release names, namespaces, hostnames, buckets, and paths before installing.
- To reuse a service, set its URL in `existing` and check the realm, clients, and permissions before rendering.

```yaml
modules: [governance, ontology, agent, analytics, dbt]
features:
  minio: true
  apisixRoutes: false
```

With this example, you still need to configure access independently or use `edge`. Before using the `lite` profile, check its development settings, especially hostnames, the gateway node, the Iceberg catalog management UI image, and sizing.

### 2. Prepare secrets

Put external credentials in `environments/shared-secrets.yaml` before generating the secrets file. The script accepts dotted keys or nested YAML. The license is an example:

```yaml
federatedQuery:
  licenseKeyB64: "<LICENSE_BASE64>"
```

Let helmfile generate the file during rendering or create it ahead of time:

```bash
python3 environments/gen_secrets.py --out environments/deployments/acme-secrets.yaml
```

On each render, helmfile invokes the script with `--ensure`. It adds missing top-level sections, fills `CHANGE-ME` placeholders when a shared value is available, and reports missing keys inside existing sections. Preserve assigned values and back up encryption keys as described in [Backup and recovery](backup-recovery.md).

### 3. Check and install releases

```bash
HANAS_DEPLOYMENT=acme helmfile -e deployment list
HANAS_DEPLOYMENT=acme helmfile -e deployment template --skip-deps >/dev/null
HANAS_DEPLOYMENT=acme HANAS_PRINT_CREDENTIALS=false helmfile -e deployment sync --skip-deps
```

Check the release set with `list`. Keep rendering output in your operations environment because manifests can contain Secrets. If you use `apply`, review the diff first and make sure helm-diff is installed.

:::note Conditions

Locally installed Compute requires the Spark and Compute images. Locally installed Hanas Catalog and Ingestion require their own images and secrets. The installer validates the configuration of these components during rendering.

:::

Watch pods, Jobs, and PVCs in the deployment namespaces. If Superset is waiting for its migration gate Secret, inspect the init Job before diagnosing credentials. When a release fails during sync, the diagnostics hook can print the path to a log archive.

### 4. Open the Console and verify access

After the Console release syncs successfully, a hook prints the Console URL and sign-in information from the configuration. Superset, Kapas, and the Iceberg catalog management UI appear only when the hook has their URLs. Check the APISIX route Job or nginx gateway status after the full command completes.

Set `HANAS_PRINT_CREDENTIALS=false` to log password key names. If the variable is unset, the hook hides passwords when `CI` is present and otherwise displays them. Retrieve credentials from the deployment secrets file or from the administrator of your existing realm.

1. Open the Console URL from a user machine and sign in.
2. Confirm that the menu matches the modules and account permissions.
3. Follow [Health checks and monitoring](health-checks.md). For a named deployment, check the input file paths before using the installer's smoke test.

## Deploy Table Maintenance and Platform Health separately

:::note Conditions

Helmfile has no maintenance or monitoring release. Adding `maintenance` to `modules` causes rendering to fail. The Console and User API images pinned in the installer include the corresponding screens. The Hanas team provides the Table Maintenance image and deployment configuration, currently as Docker Compose. The Platform Health monitoring bundle currently supports Docker hosts only.

:::

1. For Table Maintenance, prepare PostgreSQL with persistent storage, start the scheduler and register an optimizer group. Verify the optimizer heartbeat.
2. Start `table-maintenance` with the PostgreSQL connection, Keycloak issuer and JWKS, scheduler address and Federated Query URL. Check `GET /health` on port `8093`.
3. In [separate Console configuration](configuration.md), add `maintenance` to the existing `MODULES` list and set `MAINTENANCE_URL`. Preserve `/maintenance-api/` when forwarding gateway requests to Console.
4. Use a `maintenance-admin` account to [register a catalog](../query/table-maintenance.md). Verify table visibility, edit access and schedule previews on a test table.
5. For Platform Health, configure Prometheus, exporters and alert rules. Set `PROMETHEUS_URL` for User API and check **Operations** › **Platform health**. Connect Alertmanager if you need silences.

## Offline installation

On a machine with internet access, leave `imageRegistry` empty, choose the required modules, and create the bundle:

```bash
HANAS_DEPLOYMENT=acme tools/offline/bundle.sh /media/usb/hanas-acme
```

On the internal machine, open the installer directory in the bundle, add the bundled tools to `PATH`, and load the images:

```bash
cd /media/usb/hanas-acme/hanas-helm
export PATH="$(cd ../bin && pwd):$PATH"
tools/offline/load.sh registry.example.com/hanas
```

The bundle includes Helm, helmfile, kubectl, and crane for Linux amd64. The internal machine still needs Python 3, kubeconfig, and registry access. Set `imageRegistry: registry.example.com/hanas` in the deployment file, supply secrets separately, and run the sync command above.

Nodes must be able to pull images. When tags, digests, or enabled modules change, create and load a bundle for the resulting image set. Supply internal model endpoints and package mirrors if enabled AI features or user code need them.

Console bundles the Monaco editor with the application so browsers can load it without a CDN. If you deploy maintenance or monitoring separately, include those service images in your offline preparation.

## Next steps

- [Configuration reference](configuration.md)
- [API gateway and domains](gateway.md)
- [Authentication and SSO with Keycloak](identity.md)
- [Troubleshooting](troubleshooting.md)
