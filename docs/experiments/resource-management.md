# Kubernetes Resource Management

## Objective

Investigate how Kubernetes uses resource requests for workload scheduling and how the Linux kernel enforces resource limits through control groups (cgroups).

## Resource configuration

```yaml
resources:
  requests:
    cpu: "100m"
    memory: "64Mi"
  limits:
    cpu: "250m"
    memory: "128Mi"
```

Each application pod is classified as `Burstable`.

## Experiment 1 — CPU throttling

### Method

Execute a CPU-intensive Node.js process inside an existing application container for 15 seconds.

Inspect the container's cgroup configuration and CPU statistics before and after the experiment.

### Results

The container's CPU quota was 25,000 microseconds per 100,000-microsecond period, corresponding to the configured 250m CPU limit.

| Metric            | Before |   After |
| ----------------- | -----: | ------: |
| CPU time          | 0.630s |  4.434s |
| Throttled periods |      1 |     152 |
| Throttling time   | 0.174s | 11.492s |

The initial baseline was collected using the Deployment name rather than a specific pod name. Consequently, these measurements are indicative rather than a precise benchmark.

### Conclusion

CPU limits are enforced through kernel-level throttling. Exceeding the configured CPU allowance does not directly terminate the container.

## Experiment 2 — Memory exhaustion

### Method

Attempt to allocate 256 MiB of memory inside an application container with a configured limit of 128 MiB.

### Results

- The process terminated with exit code 137.
- Kubernetes reported the previous container termination reason as `OOMKilled`.
- The affected container restarted automatically.
- The existing pod identity was preserved.
- The second application replica recorded no restart.

### Conclusion

Exceeding a container's memory limit can result in termination by the Linux OOM killer. The kubelet manages subsequent container recovery.

## Experiment 3 — Scheduling constraints

### Method

Create a temporary independent pod with a CPU request exceeding the allocatable capacity of any individual node.

Repeat the experiment with a reduced CPU request.

### Results

| CPU request | Outcome                    |
| ----------- | -------------------------- |
| 5000m       | Pending — insufficient CPU |
| 500m        | Successfully scheduled     |

The scheduler reported that neither worker node could satisfy the initial request and that the control plane had an untolerated taint.

Preemption could not resolve the scheduling constraint.

### Conclusion

Kubernetes schedules workloads based on resource requests rather than instantaneous resource utilisation.

A pod must fit within the available resources of a single eligible node.

## Key findings

- Resource requests influence scheduling decisions.
- Resource limits constrain runtime resource consumption.
- CPU limits are enforced through throttling.
- Memory limits can result in OOM termination.
- Container recovery does not necessarily require pod replacement.
- Node resource allocation is distinct from actual resource utilisation.

## Architectural decisions

The configured requests and limits are retained as an initial development configuration. They have not yet been validated through realistic load testing.

Future experiments will investigate resource utilisation under sustained traffic and horizontal autoscaling.
