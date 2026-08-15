import { NextResponse } from "next/server";
import { validateApiKey } from "@/lib/api-keys";
import { processHeartbeatAndIncidents } from "@/lib/monitoring";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get("authorization");
    const customKeyHeader = request.headers.get("x-api-key");
    const rawKey = authHeader?.startsWith("Bearer ")
      ? authHeader.substring(7).trim()
      : customKeyHeader?.trim();

    let authenticatedServiceId: string | null = null;

    if (rawKey) {
      const validKey = await validateApiKey(rawKey);
      if (!validKey) {
        return NextResponse.json(
          { error: "Unauthorized: Invalid or revoked API key" },
          { status: 401 }
        );
      }
      authenticatedServiceId = validKey.serviceId;
    }

    const body = await request.json();
    const serviceIdentifier = authenticatedServiceId || body.serviceId;

    if (!serviceIdentifier) {
      return NextResponse.json(
        { error: "Missing service identifier. Provide a valid serviceId or API key." },
        { status: 400 }
      );
    }

    // Resolve service by ID or Slug
    const service = await prisma.service.findFirst({
      where: {
        OR: [{ id: serviceIdentifier }, { slug: serviceIdentifier }],
      },
    });

    if (!service) {
      return NextResponse.json(
        { error: `Service '${serviceIdentifier}' not found` },
        { status: 404 }
      );
    }

    const responseTime = typeof body.responseTime === "number" ? body.responseTime : 50;
    const statusCode = typeof body.statusCode === "number" ? body.statusCode : 200;
    const region = body.region || "us-east-1";

    const result = await processHeartbeatAndIncidents(service.id, {
      responseTime,
      statusCode,
      cpuUsage: body.cpuUsage,
      memoryUsage: body.memoryUsage,
      region,
      requestCount: body.requestCount || 1,
      errorRate: body.errorRate,
    });

    return NextResponse.json({
      success: true,
      service: {
        id: result.service.id,
        name: result.service.name,
        status: result.service.status,
        currentLatency: result.service.currentLatency,
        uptimePercentage: result.service.uptimePercentage,
        lastHeartbeatAt: result.service.lastHeartbeatAt,
      },
      metric: {
        id: result.metric.id,
        responseTime: result.metric.responseTime,
        statusCode: result.metric.statusCode,
        timestamp: result.metric.timestamp,
      },
    });
  } catch (error: any) {
    console.error("Heartbeat error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process heartbeat" },
      { status: 500 }
    );
  }
}
