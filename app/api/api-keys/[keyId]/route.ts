import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { generateApiKey } from "@/lib/api-keys";

export async function DELETE(
  request: Request,
  props: { params: Promise<{ keyId: string }> }
) {
  try {
    const { keyId } = await props.params;
    const user = await getCurrentUser();
    const userId = user?.id || (await prisma.user.findFirst())?.id;

    // Revoke key (soft delete for audit/security)
    await prisma.apiKey.updateMany({
      where: {
        id: keyId,
        ...(userId ? { userId } : {}),
      },
      data: {
        isRevoked: true,
      },
    });

    return NextResponse.json({ success: true, message: "API key revoked successfully" });
  } catch (error) {
    console.error("DELETE /api/api-keys/[id] error:", error);
    return NextResponse.json({ error: "Failed to revoke API key" }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  props: { params: Promise<{ keyId: string }> }
) {
  try {
    // Rotate API Key
    const { keyId } = await props.params;
    const user = await getCurrentUser();
    const userId = user?.id || (await prisma.user.findFirst())?.id;

    const existing = await prisma.apiKey.findFirst({
      where: {
        id: keyId,
        ...(userId ? { userId } : {}),
      },
    });

    if (!existing) {
      return NextResponse.json({ error: "API key not found" }, { status: 404 });
    }

    // Revoke old key
    await prisma.apiKey.update({
      where: { id: keyId },
      data: { isRevoked: true },
    });

    // Generate new key
    const keyData = generateApiKey();
    const newKey = await prisma.apiKey.create({
      data: {
        userId: existing.userId,
        serviceId: existing.serviceId,
        name: `${existing.name} (Rotated)`,
        keyPrefix: keyData.prefix,
        keyHash: keyData.hash,
      },
    });

    return NextResponse.json({
      success: true,
      apiKey: {
        id: newKey.id,
        name: newKey.name,
        rawKey: keyData.rawKey,
        masked: keyData.masked,
        prefix: keyData.prefix,
      },
    });
  } catch (error) {
    console.error("POST /api/api-keys/[id]/rotate error:", error);
    return NextResponse.json({ error: "Failed to rotate API key" }, { status: 500 });
  }
}
