import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { publishEvent, EVENTS } from "@/lib/redis";

export async function GET() {
  try {
    const user = await getCurrentUser();
    const userId = user?.id || (await prisma.user.findFirst())?.id;

    const deployments = await prisma.deployment.findMany({
      where: userId ? { service: { userId } } : {},
      include: {
        service: {
          select: { id: true, name: true, slug: true, environment: true },
        },
      },
      orderBy: { deployedAt: "desc" },
      take: 50,
    });

    return NextResponse.json({ deployments });
  } catch (error) {
    console.error("GET /api/deployments error:", error);
    return NextResponse.json({ error: "Failed to fetch deployments" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { serviceId, commitHash, commitMessage, branch, author, environment, status, durationSeconds } = body;

    if (!serviceId || !commitHash) {
      return NextResponse.json(
        { error: "serviceId and commitHash are required" },
        { status: 400 }
      );
    }

    const deployment = await prisma.deployment.create({
      data: {
        serviceId,
        commitHash: commitHash.slice(0, 8),
        commitMessage: commitMessage || "Automated production deployment",
        branch: branch || "main",
        author: author || "CI/CD Pipeline",
        environment: environment || "production",
        status: status || "success",
        durationSeconds: durationSeconds || 95,
        deployedAt: new Date(),
      },
      include: {
        service: true,
      },
    });

    await publishEvent(EVENTS.DEPLOYMENT, {
      deploymentId: deployment.id,
      serviceName: deployment.service.name,
      commitHash: deployment.commitHash,
      status: deployment.status,
    });

    return NextResponse.json({ success: true, deployment });
  } catch (error: any) {
    console.error("POST /api/deployments error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create deployment" },
      { status: 500 }
    );
  }
}
