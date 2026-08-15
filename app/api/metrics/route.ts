import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const range = searchParams.get("range") || "24h";
    const serviceId = searchParams.get("serviceId");

    const user = await getCurrentUser();
    const userId = user?.id || (await prisma.user.findFirst())?.id;

    // Calculate time threshold
    const now = new Date();
    let startTime = new Date();
    switch (range) {
      case "1h":
        startTime = new Date(now.getTime() - 60 * 60 * 1000);
        break;
      case "6h":
        startTime = new Date(now.getTime() - 6 * 60 * 60 * 1000);
        break;
      case "24h":
        startTime = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case "7d":
        startTime = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case "30d":
        startTime = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      default:
        startTime = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    }

    // Query services for user
    const services = await prisma.service.findMany({
      where: userId ? { userId } : {},
      select: {
        id: true,
        name: true,
        status: true,
        currentLatency: true,
        uptimePercentage: true,
        totalRequests: true,
        totalErrors: true,
      },
    });

    const serviceIds = serviceId ? [serviceId] : services.map((s) => s.id);

    // Query metrics
    const metrics = await prisma.metric.findMany({
      where: {
        serviceId: { in: serviceIds },
        timestamp: { gte: startTime },
      },
      orderBy: { timestamp: "asc" },
    });

    // Bucket into 20-30 points for smooth Recharts rendering
    const pointCount = 24;
    const intervalMs = (now.getTime() - startTime.getTime()) / pointCount;
    const chartData = [];

    for (let i = 0; i < pointCount; i++) {
      const bucketStart = new Date(startTime.getTime() + i * intervalMs);
      const bucketEnd = new Date(startTime.getTime() + (i + 1) * intervalMs);

      const bucketMetrics = metrics.filter(
        (m) => m.timestamp >= bucketStart && m.timestamp < bucketEnd
      );

      const totalReqs = bucketMetrics.reduce((acc, m) => acc + m.requestCount, 0);
      const totalErrors = bucketMetrics.filter((m) => m.statusCode >= 400).length;
      const latencies = bucketMetrics.map((m) => m.responseTime);
      const avgLatency = latencies.length
        ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length)
        : 0;

      const timeLabel =
        range === "1h" || range === "6h" || range === "24h"
          ? bucketStart.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
          : bucketStart.toLocaleDateString([], { month: "short", day: "numeric" });

      chartData.push({
        timestamp: bucketStart.toISOString(),
        timeLabel,
        requests: totalReqs,
        errors: totalErrors,
        errorRate: totalReqs > 0 ? Number(((totalErrors / totalReqs) * 100).toFixed(2)) : 0,
        latency: avgLatency,
      });
    }

    // Global Aggregate KPIs
    const totalRequests = services.reduce((acc, s) => acc + s.totalRequests, 0);
    const totalErrors = services.reduce((acc, s) => acc + s.totalErrors, 0);
    const avgUptime = services.length
      ? Number((services.reduce((acc, s) => acc + s.uptimePercentage, 0) / services.length).toFixed(2))
      : 99.98;
    const avgLatency = services.length
      ? Math.round(services.reduce((acc, s) => acc + s.currentLatency, 0) / services.length)
      : 70;
    const errorRate = totalRequests > 0
      ? Number(((totalErrors / totalRequests) * 100).toFixed(2))
      : 0.42;

    const healthyCount = services.filter((s) => s.status === "healthy").length;
    const degradedCount = services.filter((s) => s.status === "degraded").length;
    const downCount = services.filter((s) => s.status === "down").length;

    return NextResponse.json({
      chartData,
      kpis: {
        totalRequests,
        totalErrors,
        uptimePercentage: avgUptime,
        avgLatency,
        errorRate,
        counts: {
          total: services.length,
          healthy: healthyCount,
          degraded: degradedCount,
          down: downCount,
        },
      },
    });
  } catch (error) {
    console.error("GET /api/metrics error:", error);
    return NextResponse.json({ error: "Failed to fetch metrics" }, { status: 500 });
  }
}
