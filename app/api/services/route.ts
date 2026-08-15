import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateApiKey } from "@/lib/api-keys";

export async function GET() {
  try {
    const user = await getCurrentUser();
    // In demo mode or authenticated mode, default to demo user if not logged in
    const userId = user?.id || (await prisma.user.findFirst())?.id;

    if (!userId) {
      return NextResponse.json({ services: [] });
    }

    const services = await prisma.service.findMany({
      where: { userId },
      include: {
        apiKeys: {
          select: { id: true, name: true, keyPrefix: true, lastUsedAt: true, isRevoked: true },
        },
        incidents: {
          where: { status: { not: "resolved" } },
          select: { id: true, title: true, severity: true, status: true, startedAt: true },
        },
        _count: {
          select: { metrics: true, incidents: true, deployments: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ services });
  } catch (error) {
    console.error("GET /api/services error:", error);
    return NextResponse.json({ error: "Failed to fetch services" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    const userId = user?.id || (await prisma.user.findFirst())?.id;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, url, description, environment, monitoringInterval, latencyThreshold } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Service name is required" }, { status: 400 });
    }

    // Generate unique slug
    let baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (!baseSlug) baseSlug = "service";
    let slug = baseSlug;
    let counter = 1;
    while (await prisma.service.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter++}`;
    }

    // Create service
    const service = await prisma.service.create({
      data: {
        userId,
        name: name.trim(),
        slug,
        description: description?.trim() || null,
        url: url?.trim() || null,
        environment: environment || "production",
        monitoringInterval: Number(monitoringInterval) || 60,
        latencyThreshold: Number(latencyThreshold) || 500,
        status: "healthy",
        uptimePercentage: 100.0,
      },
    });

    // Generate initial API Key
    const keyData = generateApiKey();
    await prisma.apiKey.create({
      data: {
        userId,
        serviceId: service.id,
        name: `${service.name} Default Key`,
        keyPrefix: keyData.prefix,
        keyHash: keyData.hash,
      },
    });

    // Create initial seed metric so charts are never blank
    await prisma.metric.create({
      data: {
        serviceId: service.id,
        responseTime: 45,
        statusCode: 200,
        errorRate: 0,
        requestCount: 1,
        timestamp: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      service,
      apiKey: {
        rawKey: keyData.rawKey,
        masked: keyData.masked,
        prefix: keyData.prefix,
      },
    });
  } catch (error: any) {
    console.error("POST /api/services error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create service" },
      { status: 500 }
    );
  }
}
