# DevOps Lab

A hands-on engineering project exploring Kubernetes, infrastructure automation, container orchestration, observability and production reliability.

## Objectives

- Kubernetes architecture and workload orchestration
- Networking and load balancing
- Horizontal scaling and self-healing
- Infrastructure as Code
- CI/CD and GitOps
- Observability and distributed tracing
- Load testing and failure recovery

## Local infrastructure

The local development environment uses kind (Kubernetes in Docker) to provision a three-node Kubernetes cluster:

- One control plane node
- Two worker nodes

## Prerequisites

- Docker
- kind v0.33.0
- kubectl v1.37.0

## Create the cluster

```bash
kind create cluster --name devops-lab --config infrastructure/kind/cluster.yaml
```

## Verify the cluster

```bash
kubectl get nodes
```

All three nodes should report a status of `Ready`.

## Delete the cluster

```bash
kind delete cluster --name devops-lab
```

## Hello World API

A containerised Express and TypeScript API used to demonstrate Kubernetes workload orchestration and internal networking.

### Endpoints

| Endpoint            | Description                             |
| ------------------- | --------------------------------------- |
| `GET /`             | Basic application response              |
| `GET /health/live`  | Application liveness status             |
| `GET /health/ready` | Application readiness status            |
| `GET /info`         | Instance hostname, uptime and timestamp |

### Build and deploy

Run the following commands from the repository root with the local cluster running.

```bash
docker build -t hello-world-api:0.2.3 applications/hello-world-api

kind load docker-image hello-world-api:0.2.3 --name devops-lab

kubectl apply -f infrastructure/kubernetes/hello-world-api/
```

### Verify deployment

```bash
kubectl get deployments
kubectl get replicasets
kubectl get pods -o wide
kubectl get services
```

### Internal connectivity

The API runs with two replicas and is accessible within the cluster through a ClusterIP Service.

Test connectivity and internal DNS resolution:

```bash
kubectl exec deployment/hello-world-api -- node -e "fetch('http://hello-world-api/info').then(r => r.json()).then(console.log)"
```

### Architecture

- Two independently scheduled application pods.
- A Deployment managing the desired application state.
- A ReplicaSet maintaining the desired replica count.
- A ClusterIP Service providing stable internal networking.
- A multi-stage Docker build running as a non-root user.
- Dedicated liveness and readiness probes for application health monitoring and automatic recovery.

External access and automated deployment pipelines will be introduced in subsequent development stages.

## Engineering experiments

Documented experiments exploring Kubernetes behaviour, failure
recovery and infrastructure reliability.

- [Health probes and application recovery](docs/experiments/health-probes.md)
  — Liveness and readiness probes, container recovery and EndpointSlice behaviour.

- [Resource management](docs/experiments/resource-management.md)
  — CPU throttling, memory exhaustion and scheduling constraints.

## Project status

In active development.
