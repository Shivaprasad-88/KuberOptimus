export interface OptimizationResult {
  analysis: string;
  suggestions: {
    cpu: { request: string; limit: string };
    memory: { request: string; limit: string };
  };
  scalingDecision: string;
  prediction: string;
  yaml: string;
}

export function analyzeMetricsLocally(metrics: string): OptimizationResult {
  const text = metrics.toLowerCase();
  
  // Robust Regex-based Value Extractor
  const findVal = (keys: string[], fallback: number = 0): number => {
    for (const key of keys) {
      // Matches "key": "value", "key: value", "key = value", etc.
      const regex = new RegExp(`["']?${key}["']?\\s*[:=]\\s*["']?([\\d.mgi]+)["']?`, 'i');
      const match = text.match(regex);
      if (match) {
        const val = match[1];
        const num = parseFloat(val);
        if (val.includes('gi')) return num * 1024;
        if (val.includes('mi')) return num;
        if (val.includes('m')) return num;
        if (num < 10 && !val.includes('m')) return num * 1000; // 0.5 -> 500m
        return num;
      }
    }
    return fallback;
  };

  // Extract Data
  const cpuUsage = findVal(['cpu_usage', 'cpu-usage', 'cpu usage', 'cpu_avg', 'cpu p95'], 0);
  const cpuReq = findVal(['cpu_request', 'cpu-request', 'cpu request', 'cpu_req'], 0);
  const cpuLim = findVal(['cpu_limit', 'cpu-limit', 'cpu limit', 'cpu_lim'], 0);
  
  const memUsage = findVal(['memory_usage', 'memory-usage', 'memory usage', 'mem_usage', 'memory p95'], 0);
  const memReq = findVal(['memory_request', 'memory-request', 'memory request', 'mem_req'], 0);
  const memLim = findVal(['memory_limit', 'memory-limit', 'memory limit', 'mem_lim'], 0);
  
  const replicas = findVal(['replicas', 'replica_count'], 1);
  const hasLeak = text.includes('leak') || text.includes('gradual memory increase') || text.includes('increase');

  // Expert Calculations
  const effCpu = cpuUsage || 100;
  const effMem = memUsage || 128;

  // Suggestions (P95 + 15% buffer, Max + 25% buffer)
  const suggestedCpuReq = Math.max(Math.ceil(effCpu * 1.15), 50);
  const suggestedCpuLimit = Math.max(Math.ceil(effCpu * 2.5), 200);
  
  const suggestedMemReq = Math.max(Math.ceil(effMem * 1.15), 64);
  const suggestedMemLimit = Math.max(Math.ceil(effMem * 1.5), 256);

  // Analysis Generation
  let analysisSteps = [];
  if (cpuUsage && cpuReq) {
    const cpuDiff = cpuReq - cpuUsage;
    analysisSteps.push(`CPU usage (${cpuUsage}m) is ${cpuDiff > 0 ? 'below' : 'above'} request (${cpuReq}m) → ${cpuDiff > 0 ? 'underutilized' : 'overloaded'} CPU.`);
  }
  if (memUsage && memLim) {
    const memDiff = memLim - memUsage;
    analysisSteps.push(`Memory usage (${memUsage}Mi) is ${memDiff < 100 ? 'critically close to' : 'within'} limit (${memLim}Mi) → ${memDiff < 100 ? 'CRITICAL condition' : 'stable'}.`);
  }
  if (replicas === 1) {
    analysisSteps.push(`Only 1 replica detected → No fault tolerance. Single point of failure.`);
  }
  if (hasLeak) {
    analysisSteps.push(`Historical trend shows gradual memory increase → Possible memory leak or cache accumulation.`);
  }

  const scalingDecision = (memUsage > memReq * 0.9 || memUsage > memLim * 0.8) 
    ? "Scale Up Required (Memory Bottleneck Detected)" 
    : (cpuUsage < cpuReq * 0.3) 
    ? "Scale Down Recommended (CPU Over-provisioned)" 
    : "Maintain Current Scale";

  const prediction = hasLeak 
    ? "Memory usage is likely to exceed limits soon, causing OOM (Out Of Memory) errors and pod restarts."
    : "Workload appears stable, but single replica poses a high risk of service downtime during updates or failures.";

  // Smart YAML (Deployment + HPA if replicas are low)
  const yaml = replicas === 1 ? `apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: optimized-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: workload
  minReplicas: 1
  maxReplicas: 5
  metrics:
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 75
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: optimized-workload
spec:
  template:
    spec:
      containers:
      - name: app
        resources:
          requests:
            cpu: "${suggestedCpuReq}m"
            memory: "${suggestedMemReq}Mi"
          limits:
            cpu: "${suggestedCpuLimit}m"
            memory: "${suggestedMemLimit}Mi"` : `apiVersion: apps/v1
kind: Deployment
metadata:
  name: optimized-workload
spec:
  template:
    spec:
      containers:
      - name: app
        resources:
          requests:
            cpu: "${suggestedCpuReq}m"
            memory: "${suggestedMemReq}Mi"
          limits:
            cpu: "${suggestedCpuLimit}m"
            memory: "${suggestedMemLimit}Mi"`;

  return {
    analysis: analysisSteps.join('\n'),
    suggestions: {
      cpu: { request: `${suggestedCpuReq}m`, limit: `${suggestedCpuLimit}m` },
      memory: { request: `${suggestedMemReq}Mi`, limit: `${suggestedMemLimit}Mi` }
    },
    scalingDecision,
    prediction,
    yaml
  };
}
