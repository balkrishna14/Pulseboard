import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculatePercentile } from "@/lib/monitoring";

export async function GET(
  request: Request,
  props: { params: Promise<{ serviceId: string }> }
) {
  try {
    const { serviceId } = await props.params;
    const user = await getCurrentUser();
    const userId = user?.id || (await prisma.user.findFirst())?.id;

    const service = await prisma.service.findFirst({
      where: {
        AND: [
          userId ? { userId } : {},
          {
            OR: [{ id: serviceId }, { slug: serviceId }],
          },
        ],
      },
      include: {
        apiKeys: {
          select: { id: true, name: true, keyPrefix: true, lastUsedAt: true, isRevoked: true, createdAt: true },
        },
        incidents: {
          orderBy: { createdAt: "desc" },
          include: { events: { orderBy: { createdAt: "asc" } } },
          take: 10,
        },
        deployments: {
          orderBy: { deployedAt: "desc" },
          take: 10,
        },
        metrics: {
          orderBy: { timestamp: "desc" },
          take: 100,
        },
      },
    });

    if (!service) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 });
    }

    // Calculate P50, P95, P99
    const latencies = service.metrics.map((m) => m.responseTime);
    const p50 = calculatePercentile(latencies, 50);
    const p95 = calculatePercentile(latencies, 95);
    const p99 = calculatePercentile(latencies, 99);
    const avgLatency = latencies.length
      ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length)
      : 0;

    return NextResponse.json({
      service: {
        ...service,
        metrics: service.metrics.reverse(), // chronologically ascending for graphs
        stats: {
          p50,
          p95,
          p99,
          avgLatency,
          totalDataPoints: service.metrics.length,
        },
      },
    });
  } catch (error) {
    console.error("GET /api/services/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch service" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  props: { params: Promise<{ serviceId: string }> }
) {
  try {
    const { serviceId } = await props.params;
    const body = await request.json();
    const { name, description, url, environment, monitoringInterval, latencyThreshold, status } = body;

    const updated = await prisma.service.update({
      where: { id: serviceId },
      data: {
        ...(name && { name: name.trim() }),
        ...(description !== undefined && { description }),
        ...(url !== undefined && { url }),
        ...(environment && { environment }),
        ...(monitoringInterval && { monitoringInterval: Number(monitoringInterval) }),
        ...(latencyThreshold && { latencyThreshold: Number(latencyThreshold) }),
        ...(status && { status }),
      },
    });

    return NextResponse.json({ success: true, service: updated });
  } catch (error) {
    console.error("PATCH /api/services/[id] error:", error);
    return NextResponse.json({ error: "Failed to update service" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  props: { params: Promise<{ serviceId: string }> }
) {
  try {
    const { serviceId } = await props.params;
    await prisma.service.delete({
      where: { id: serviceId },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/services/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete service" }, { status: 500 });
  }
}
