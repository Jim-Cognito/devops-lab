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

## Project status

In active development.
