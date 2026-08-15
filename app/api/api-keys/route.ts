import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateApiKey } from "@/lib/api-keys";

export async function GET() {
  try {
    const user = await getCurrentUser();
    const userId = user?.id || (await prisma.user.findFirst())?.id;

    if (!userId) {
      return NextResponse.json({ apiKeys: [] });
    }

    const apiKeys = await prisma.apiKey.findMany({
      where: { userId },
      include: {
        service: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      apiKeys: apiKeys.map((k) => ({
        id: k.id,
        name: k.name,
        serviceId: k.serviceId,
        serviceName: k.service?.name,
        keyPrefix: k.keyPrefix,
        masked: `${k.keyPrefix}••••••••••••••••`,
        lastUsedAt: k.lastUsedAt,
        isRevoked: k.isRevoked,
        createdAt: k.createdAt,
      })),
    });
  } catch (error) {
    console.error("GET /api/api-keys error:", error);
    return NextResponse.json({ error: "Failed to fetch API keys" }, { status: 500 });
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
    const { name, serviceId } = body;

    const keyData = generateApiKey();

    const apiKey = await prisma.apiKey.create({
      data: {
        userId,
        serviceId: serviceId || null,
        name: name?.trim() || "Default API Key",
        keyPrefix: keyData.prefix,
        keyHash: keyData.hash,
      },
      include: {
        service: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json({
      success: true,
      apiKey: {
        id: apiKey.id,
        name: apiKey.name,
        serviceId: apiKey.serviceId,
        serviceName: apiKey.service?.name,
        rawKey: keyData.rawKey,
        masked: keyData.masked,
        prefix: keyData.prefix,
        createdAt: apiKey.createdAt,
      },
    });
  } catch (error: any) {
    console.error("POST /api/api-keys error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create API key" },
      { status: 500 }
    );
  }
}
