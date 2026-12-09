# Kubernetes Health Probes

## Objective

Demonstrate application-level failure detection and automatic recovery using Kubernetes liveness and readiness probes.

## Configuration

| Parameter         | Liveness       | Readiness       |
| ----------------- | -------------- | --------------- |
| Endpoint          | `/health/live` | `/health/ready` |
| Initial delay     | 5s             | 2s              |
| Period            | 10s            | 5s              |
| Timeout           | 2s             | 2s              |
| Failure threshold | 3              | 2               |

## Experiment 01 — Unresponsive application

### Method

Temporarily block the Node.js event loop using a synchronous infinite loop within a development-only fault injection endpoint.

### Observed results

- Both health probes timed out.
- The affected pod became unready.
- Three consecutive liveness failures triggered container termination.
- The container terminated with exit code 137, consistent with forced termination.
- The container restarted approximately 30 seconds after termination was initiated.
- Readiness recovered approximately 5 seconds after restart.
- The pod retained its original name.
- The container restart count increased from 0 to 1.
- The second replica remained healthy.

### Conclusion

Kubernetes successfully detected and recovered an unresponsive application without replacing the entire pod.

## Experiment 02 — Temporary dependency failure

### Method

Simulate an unavailable dependency by returning HTTP 503 from the readiness endpoint for 30 seconds whilst keeping the liveness endpoint operational.

### Observed results

- The affected pod became unready whilst remaining in the Running state.
- The EndpointSlice retained the affected pod's IP address but updated its conditions:

```yaml
conditions:
  ready: false
  serving: false
  terminating: false
```

- The pod recovered its readiness automatically.
- The container restart count remained at 0.
- The second replica remained ready.

### Conclusion

Readiness probes allow Kubernetes to exclude an unavailable application from normal Service traffic without unnecessarily restarting its container.

Traffic redistribution was inferred from EndpointSlice conditions rather than directly measured.

## Architectural decisions

- Separate liveness and readiness endpoints.
- More sensitive readiness checks than liveness checks.
- External dependency failures should not ordinarily trigger container restarts.
- Startup probes deferred because the application starts quickly.
- Temporary fault injection endpoints removed following experimentation.

## Future improvements

- Graceful shutdown and connection draining.
- Resource requests and limits.
- Automated failure experiments.
- Recovery metrics and alerting through Prometheus and Grafana.
