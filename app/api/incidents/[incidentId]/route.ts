import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { publishEvent, EVENTS } from "@/lib/redis";

export async function GET(
  request: Request,
  props: { params: Promise<{ incidentId: string }> }
) {
  try {
    const { incidentId } = await props.params;

    const incident = await prisma.incident.findUnique({
      where: { id: incidentId },
      include: {
        service: {
          include: {
            deployments: { take: 5, orderBy: { deployedAt: "desc" } },
            metrics: { take: 30, orderBy: { timestamp: "desc" } },
          },
        },
        events: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!incident) {
      return NextResponse.json({ error: "Incident not found" }, { status: 404 });
    }

    return NextResponse.json({ incident });
  } catch (error) {
    console.error("GET /api/incidents/[id] error:", error);
    return NextResponse.json({ error: "Failed to fetch incident" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  props: { params: Promise<{ incidentId: string }> }
) {
  try {
    const { incidentId } = await props.params;
    const body = await request.json();
    const { status, message, rootCause } = body;

    const existing = await prisma.incident.findUnique({
      where: { id: incidentId },
      include: { service: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Incident not found" }, { status: 404 });
    }

    const isResolving = status === "resolved";

    const updated = await prisma.incident.update({
      where: { id: incidentId },
      data: {
        ...(status && { status }),
        ...(rootCause && { rootCause }),
        ...(isResolving && { resolvedAt: new Date() }),
        ...(message && {
          events: {
            create: {
              status: status || existing.status,
              message,
            },
          },
        }),
      },
      include: {
        events: { orderBy: { createdAt: "desc" } },
        service: true,
      },
    });

    // If resolving incident, check if there are other open incidents on the service
    if (isResolving) {
      const openIncidents = await prisma.incident.count({
        where: {
          serviceId: existing.serviceId,
          status: { in: ["investigating", "identified", "monitoring"] },
        },
      });

      if (openIncidents === 0) {
        await prisma.service.update({
          where: { id: existing.serviceId },
          data: { status: "healthy" },
        });
      }
    }

    await publishEvent(EVENTS.INCIDENT_UPDATED, {
      incidentId: updated.id,
      serviceId: updated.serviceId,
      serviceName: updated.service.name,
      status: updated.status,
      message,
    });

    return NextResponse.json({ success: true, incident: updated });
  } catch (error: any) {
    console.error("PATCH /api/incidents/[id] error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update incident" },
      { status: 500 }
    );
  }
}
