import { prisma } from "./prisma";
import { publishEvent, setCachedValue, EVENTS } from "./redis";

export function calculatePercentile(values: number[], p: number): number {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(Math.floor((p / 100) * sorted.length), sorted.length - 1);
  return Math.round(sorted[index]);
}

export function evaluateHealthStatus(
  latency: number,
  threshold: number,
  statusCode: number
): "healthy" | "degraded" | "down" {
  if (statusCode >= 500) return "down";
  if (statusCode >= 400) return "degraded";
  if (latency >= threshold * 1.5) return "down";
  if (latency >= threshold) return "degraded";
  return "healthy";
}

export async function processHeartbeatAndIncidents(
  serviceId: string,
  metric: {
    responseTime: number;
    statusCode: number;
    errorRate?: number;
    requestCount?: number;
    cpuUsage?: number;
    memoryUsage?: number;
    region?: string;
  }
) {
  const service = await prisma.service.findUnique({
    where: { id: serviceId },
    include: {
      incidents: {
        where: {
          status: { in: ["investigating", "identified", "monitoring"] },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!service) {
    throw new Error("Service not found");
  }

  const calculatedStatus = evaluateHealthStatus(
    metric.responseTime,
    service.latencyThreshold,
    metric.statusCode
  );

  // Store the metric
  const savedMetric = await prisma.metric.create({
    data: {
      serviceId,
      responseTime: metric.responseTime,
      statusCode: metric.statusCode,
      errorRate: metric.errorRate ?? (metric.statusCode >= 400 ? 100 : 0),
      requestCount: metric.requestCount ?? 1,
      cpuUsage: metric.cpuUsage,
      memoryUsage: metric.memoryUsage,
      region: metric.region ?? "us-east-1",
      timestamp: new Date(),
    },
  });

  // Calculate updated overall uptime & total stats
  const totalRequests = service.totalRequests + (metric.requestCount ?? 1);
  const isError = metric.statusCode >= 400;
  const totalErrors = service.totalErrors + (isError ? 1 : 0);
  const uptimePercentage = totalRequests > 0 
    ? Math.max(0, Math.min(100, Number((((totalRequests - totalErrors) / totalRequests) * 100).toFixed(3))))
    : 100.0;

  // Update Service
  const updatedService = await prisma.service.update({
    where: { id: serviceId },
    data: {
      status: calculatedStatus,
      currentLatency: metric.responseTime,
      lastHeartbeatAt: new Date(),
      totalRequests,
      totalErrors,
      uptimePercentage,
    },
  });

  // Update Redis cache for fast reads
  await setCachedValue(`service:${serviceId}:state`, {
    id: updatedService.id,
    name: updatedService.name,
    status: calculatedStatus,
    currentLatency: metric.responseTime,
    lastHeartbeatAt: new Date(),
    uptimePercentage,
  }, 300);

  // Incident Management
  const activeIncident = service.incidents[0];

  if (calculatedStatus === "down" || calculatedStatus === "degraded") {
    const isLatencySpike = metric.responseTime >= service.latencyThreshold;
    const isServerError = metric.statusCode >= 500;

    const title = isServerError
      ? `HTTP ${metric.statusCode} Server Error Detected`
      : isLatencySpike
      ? `High Latency Detected (${Math.round(metric.responseTime)}ms > ${service.latencyThreshold}ms threshold)`
      : `Service Health Degraded`;

    const severity = isServerError || metric.responseTime >= service.latencyThreshold * 2 ? "critical" : "high";

    if (!activeIncident) {
      // Create new incident
      const newIncident = await prisma.incident.create({
        data: {
          serviceId,
          title,
          description: `Automatic detection: Response latency measured at ${Math.round(
            metric.responseTime
          )}ms with status code ${metric.statusCode} from region ${metric.region || "us-east-1"}.`,
          severity,
          status: "investigating",
          triggeredBy: isServerError ? "auto_downtime" : "auto_latency",
          events: {
            create: {
              status: "investigating",
              message: `Automated alert triggered: ${title}`,
            },
          },
        },
      });

      await publishEvent(EVENTS.INCIDENT_CREATED, {
        incidentId: newIncident.id,
        serviceId,
        serviceName: service.name,
        title,
        severity,
      });
    } else {
      // Append event to existing incident
      await prisma.incidentEvent.create({
        data: {
          incidentId: activeIncident.id,
          status: "update",
          message: `Ongoing anomaly: ${Math.round(metric.responseTime)}ms response time, HTTP ${metric.statusCode}.`,
        },
      });
    }
  } else if (calculatedStatus === "healthy" && activeIncident) {
    // Service recovered! Auto-resolve incident
    const resolvedIncident = await prisma.incident.update({
      where: { id: activeIncident.id },
      data: {
        status: "resolved",
        resolvedAt: new Date(),
        events: {
          create: {
            status: "resolved",
            message: `Service automatically recovered to normal operation (${Math.round(
              metric.responseTime
            )}ms response time).`,
          },
        },
      },
    });

    await publishEvent(EVENTS.INCIDENT_UPDATED, {
      incidentId: resolvedIncident.id,
      serviceId,
      serviceName: service.name,
      status: "resolved",
    });
  }

  // Publish real-time heartbeat event to SSE stream
  await publishEvent(EVENTS.HEARTBEAT, {
    serviceId,
    serviceName: service.name,
    status: calculatedStatus,
    responseTime: metric.responseTime,
    statusCode: metric.statusCode,
    timestamp: new Date().toISOString(),
    uptimePercentage,
  });

  return {
    service: updatedService,
    metric: savedMetric,
  };
}
