---
title: Ports and endpoints
sidebar_label: Ports and endpoints
sidebar_position: 2
description: Services, ports, and API prefixes of Hanas Data Platform components inside Kubernetes and through the gateway.
---

This page lists Hanas Data Platform ports and endpoints for configuring firewalls, gateways, NetworkPolicies, and SQL clients.

:::note Scope

The Service names, namespaces, and ports below follow the installer’s base configuration. Values can vary by deployment. Use `kubectl get svc` in the relevant namespace to confirm running Services.

:::

## In-cluster Services

Application Services use ClusterIP in the base configuration. Headless Services provide DNS for pods that need stable addresses.

| Component | Namespace | Service | Service ports and purpose |
|---|---|---|---|
| Hanas Console | `dataplatform` | `console-ui` | `80` for web and reverse proxy traffic, forwarded to container port `8080`. |
| User API | `dataplatform` | `console-user-api` | `8081` for the users and permissions API. |
| Federated Query | `dataplatform` | Main Service | `9047` for HTTP and REST API, `31010` for JDBC and ODBC, `32010` for Arrow Flight. |
| Federated Query | `dataplatform` | Headless Service | `9047`, `31010`, `32010`, `45678`, `45679`, `44349`, `50000` for stable DNS and internal connections. |
| ZooKeeper | `dataplatform` | Federated Query ZooKeeper Service | `2181` for internal clients. The ZooKeeper headless Service uses `2888` and `3888` for synchronization and leader election. |
| Keycloak | `keycloak-dp` | `keycloak` | `80` for OIDC and the Admin API, forwarded to container port `8080`. |
| MinIO | `hanas-minio` | `hanas-minio` | `9000` for the S3 API. The MinIO administration UI is disabled by default. |
| Iceberg catalog | See the command below | Main Service | `8181` for the REST catalog under `/api/catalog`, `8182` for management endpoints. |
| Iceberg catalog administration UI | Same namespace as the Iceberg catalog | UI Service | `8080` for the web UI and the `/api/` proxy to the catalog. |
| Apache Superset | `superset-dp` | `superset` | `8088` for the UI and API. |
| Ontology API | `ontology` | `ontology-ontology-platform-api` | `8200` for the REST API. |
| Ontology graph worker | `ontology` | `ontology-ontology-platform-graph-worker` | `8210` for graph processing. |
| Kapas | `kapas` | `kapas-web` | `8088` for the UI, API, and SSO callback. |
| dbt runner | `dbt-studio` | `dbt-dbt-runner` | `8080` for the dbt runner API. |
| Compute | `dbt-studio` | `dbt-dbt-runner` | `8081` for the Compute API when Compute is installed in the same pod. |
| Hanas Catalog API | `hanas-catalog` | `hanas-catalog-api` | `8091` for the catalog API. |
| Ingestion | `ingestion` | `ingestion-service` | `8090` for the API and health endpoint. |

| Datastore | Service in the base configuration | Ports |
|---|---|---:|
| PostgreSQL for Keycloak | `keycloak-postgresql` | 5432 |
| PostgreSQL and Redis for Superset | `superset-superset-postgresql`, `superset-superset-redis-master` | 5432, 6379 |
| PostgreSQL and Redis for Ontology | `ontology-ontology-platform-postgres`, `ontology-ontology-platform-redis` | 5432, 6379 |
| PostgreSQL and Redis for Kapas | `kapas-postgres`, `kapas-redis` | 5432, 6379 |
| PostgreSQL and Redis for dbt runner | `dbt-postgresql`, `dbt-redis-master` | 5432, 6379 |
| PostgreSQL for Hanas Catalog and Ingestion | `hanas-catalog-postgres`, `ingestion-service-postgres` | 5432 |
| PostgreSQL for the Iceberg catalog | PostgreSQL Service in the Iceberg catalog namespace | 5432 |

:::note Requirements

Optional Services are present when the corresponding module or infrastructure switch is enabled and the installer deploys them locally. For services reused through `existing`, find the URL in the deployment configuration. See the [Configuration reference](../operate/configuration.md).

[Table Maintenance](../query/table-maintenance.md) requires a separate deployment. The sample maps the `table-maintenance` API port `8093` to host port `38093`. Keep scheduler REST port `1630`, optimizer Thrift port `1261` and PostgreSQL port `5432` internal.

:::

Replace `<catalog-namespace>` with the configured Iceberg catalog namespace.

```bash
kubectl -n dataplatform get svc federated-query federated-query-headless federated-query-zookeeper
kubectl -n <catalog-namespace> get svc
```

:::note Requirements

To expose the Iceberg catalog administration UI through APISIX, enable the catalog, the administration UI, and route registration. The gateway directs the UI’s dedicated host to port `8080`. Port `8182` is for in-cluster access. See [API gateway and domain names](../operate/gateway.md).

:::

## Federated Query ports

| Port | Protocol | Purpose |
|---:|---|---|
| 9047 | HTTP | Web and [REST API](../develop/federated-query-api.md). |
| 31010 | JDBC, ODBC | Connection endpoint for [SQL clients](../develop/sql-clients.md). |
| 32010 | Apache Arrow Flight, Flight SQL | Separate connection endpoint for [SQL clients](../develop/sql-clients.md). |
| 45678, 45679 | Inter-node communication | Internal Federated Query traffic. |
| 2181 | ZooKeeper | In-cluster coordination. |

The Hanas Catalog connector uses Apache Arrow Flight to collect Federated Query metadata. The default port is `32010`.

## Paths through Hanas Console

Hanas Console generates its proxy configuration at container startup. The Helm installer enables per-request DNS resolution for the proxy. The gateway can handle some paths before requests reach Hanas Console. See [API gateway and domain names](../operate/gateway.md).

| Prefix | Service | Requirement | Documentation |
|---|---|---|---|
| `/api/`, `/apiv2/`, `/oauth/` | Federated Query | Core | [Federated Query REST API](../develop/federated-query-api.md) |
| `/user-api/` | User API | Core | [Manage users, groups, and roles](../operate/user-management.md) |
| `/user-api/api/monitor/` | User API | Prometheus for metrics, Alertmanager for silences | [Platform health](../operate/health-checks.md) |
| `/catalog-api/` | Hanas Catalog | `governance` | [Hanas Catalog API](../develop/catalog-api.md) |
| `/ontology-api/`, `/api/chat/` | Ontology API | `ontology` | [Ontology API](../develop/ontology-api.md) |
| `/api/kapas/` | Kapas | `agent`. APISIX can handle this path. | [Kapas API and SSE](../develop/kapas-api.md) |
| `/ingest-api/` | Ingestion | `ingestion` | [Data ingestion](../connect/ingestion.md) |
| `/maintenance-api/` | `table-maintenance` | `maintenance` and `MAINTENANCE_URL` | [Table Maintenance](../query/table-maintenance.md) |
| `/dbt-runner/` | dbt runner | `dbt`, `pipeline`, or `compute` | [dbt Studio](../transform/dbt-studio.md) |
| `/compute-api/compute/`, `/compute-api/sse/compute-runs/` | Compute | `compute` | [Compute](../transform/compute.md) |

Console strips `/maintenance-api/` before forwarding. For example, `GET /maintenance-api/maintenance/me` reaches `GET /maintenance/me` on the service. Monitoring uses `status`, `range`, `alerts` and `silences` under `/user-api/api/monitor/`. For HTTPS backends behind a gateway, verify the target Host and SNI.

When a module is disabled, the Hanas Console proxy returns HTTP `503` with `module_not_deployed` for its prefix. For an enabled module, a `503` code ending in `_not_configured` indicates that Hanas Console lacks the backend URL. The gateway can route Kapas if Hanas Console has no Kapas URL.

:::caution Current limitation

The `/orchestrator/api/` prefix is reserved for the orchestration service. The Helm installer currently uses dbt runner for in-project Pipelines. The orchestration path returns `503` with `orchestrator_not_configured` if `pipeline` is enabled and the separate backend is unconfigured.

:::

## Health endpoints

Call these paths directly on the Service or pod inside the cluster. For Keycloak, the check uses the OIDC discovery document for the configured realm.

| Service | Direct path | Port |
|---|---|---:|
| Federated Query | `GET /apiv2/server_status` | 9047 |
| Keycloak | `GET /realms/<realm>/.well-known/openid-configuration` | 80 |
| Ontology API | `GET /readyz` | 8200 |
| Ontology graph worker | `GET /healthz` | 8210 |
| Kapas | `GET /api/healthz` | 8088 |
| dbt runner and Compute | `GET /actuator/health/liveness`, `GET /actuator/health/readiness` | 8080, 8081 |
| Ingestion | `GET /health` | 8090 |
| Table Maintenance | `GET /health`, `GET /actuator/health` | 8093 |
| Hanas Catalog API | `GET /catalog-api/health` | 8091 |
| Iceberg catalog | `GET /q/health/ready`, `GET /q/health/live` | 8182 |

The chart uses TCP probes for dbt runner and Compute. Actuator endpoints for these services and Ingestion provide additional in-cluster health signals and metrics. Hanas Console blocks the Actuator paths for dbt runner and Ingestion. See [Health checks and monitoring](../operate/health-checks.md).

## Network notes

- Use the gateway web port for Hanas Console. Publish the JDBC, ODBC, or Arrow Flight port when clients need to connect from outside the cluster.
- Keep datastore ports, the Iceberg catalog management port, and Federated Query inter-node ports on the internal network.
- If a NetworkPolicy restricts dbt runner pod egress, allow the Compute container to reach the Kubernetes API server. See [Deployment architecture](../operate/deployment-architecture.md).

## Next

- [Components and versions](components-and-versions.md).
- [API gateway and domain names](../operate/gateway.md).
- [Health checks and monitoring](../operate/health-checks.md).
