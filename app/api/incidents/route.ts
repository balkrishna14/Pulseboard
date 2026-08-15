import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { publishEvent, EVENTS } from "@/lib/redis";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const serviceId = searchParams.get("serviceId");

    const user = await getCurrentUser();
    const userId = user?.id || (await prisma.user.findFirst())?.id;

    const where: any = {};
    if (userId) {
      where.service = { userId };
    }
    if (serviceId) {
      where.serviceId = serviceId;
    }
    if (status === "open") {
      where.status = { in: ["investigating", "identified", "monitoring"] };
    } else if (status === "resolved") {
      where.status = "resolved";
    }

    const incidents = await prisma.incident.findMany({
      where,
      include: {
        service: {
          select: { id: true, name: true, slug: true, status: true, environment: true },
        },
        events: {
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ incidents });
  } catch (error) {
    console.error("GET /api/incidents error:", error);
    return NextResponse.json({ error: "Failed to fetch incidents" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { serviceId, title, description, severity } = body;

    if (!serviceId || !title) {
      return NextResponse.json(
        { error: "Service and Title are required" },
        { status: 400 }
      );
    }

    const service = await prisma.service.findUnique({
      where: { id: serviceId },
    });

    if (!service) {
      return NextResponse.json({ error: "Service not found" }, { status: 404 });
    }

    const incident = await prisma.incident.create({
      data: {
        serviceId,
        title: title.trim(),
        description: description?.trim() || "Manual incident created by operator.",
        severity: severity || "medium",
        status: "investigating",
        triggeredBy: "manual",
        events: {
          create: {
            status: "investigating",
            message: `Incident manually declared: ${title.trim()}`,
          },
        },
      },
      include: {
        service: true,
        events: true,
      },
    });

    // Update service status to degraded if it was healthy
    if (service.status === "healthy") {
      await prisma.service.update({
        where: { id: serviceId },
        data: { status: "degraded" },
      });
    }

    await publishEvent(EVENTS.INCIDENT_CREATED, {
      incidentId: incident.id,
      serviceId,
      serviceName: service.name,
      title: incident.title,
      severity: incident.severity,
    });

    return NextResponse.json({ success: true, incident });
  } catch (error: any) {
    console.error("POST /api/incidents error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create incident" },
      { status: 500 }
    );
  }
}
