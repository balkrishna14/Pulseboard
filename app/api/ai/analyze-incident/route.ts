import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateIncidentAnalysis } from "@/lib/ai-assistant";

export async function POST(request: Request) {
  try {
    const { incidentId } = await request.json();

    if (!incidentId) {
      return NextResponse.json({ error: "incidentId is required" }, { status: 400 });
    }

    const incident = await prisma.incident.findUnique({
      where: { id: incidentId },
      include: {
        service: {
          include: {
            metrics: {
              orderBy: { timestamp: "desc" },
              take: 50,
            },
            deployments: {
              orderBy: { deployedAt: "desc" },
              take: 10,
            },
          },
        },
      },
    });

    if (!incident) {
      return NextResponse.json({ error: "Incident not found" }, { status: 404 });
    }

    const analysis = await generateIncidentAnalysis({
      incident: {
        id: incident.id,
        title: incident.title,
        description: incident.description,
        severity: incident.severity,
        status: incident.status,
        startedAt: incident.startedAt,
      },
      service: {
        name: incident.service.name,
        latencyThreshold: incident.service.latencyThreshold,
        currentLatency: incident.service.currentLatency,
        environment: incident.service.environment,
      },
      recentMetrics: incident.service.metrics,
      recentDeployments: incident.service.deployments,
    });

    // Save generated AI analysis to DB
    await prisma.incident.update({
      where: { id: incidentId },
      data: {
        aiAnalysis: JSON.stringify(analysis),
      },
    });

    return NextResponse.json({
      success: true,
      analysis,
    });
  } catch (error: any) {
    console.error("AI Incident Analysis error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to analyze incident" },
      { status: 500 }
    );
  }
}
