import crypto from "crypto";
import { prisma } from "./prisma";

export interface GeneratedApiKey {
  rawKey: string;
  prefix: string;
  hash: string;
  masked: string;
}

export function generateApiKey(): GeneratedApiKey {
  const randomBytes = crypto.randomBytes(24).toString("base64url");
  const rawKey = `pb_live_${randomBytes}`;
  const prefix = rawKey.slice(0, 14); // e.g. "pb_live_a1B2c3"
  const hash = hashApiKey(rawKey);
  const masked = `${prefix}••••••••••••••••`;

  return { rawKey, prefix, hash, masked };
}

export function hashApiKey(rawKey: string): string {
  return crypto.createHash("sha256").update(rawKey.trim()).digest("hex");
}

export async function validateApiKey(rawKey: string) {
  if (!rawKey || !rawKey.startsWith("pb_live_")) {
    return null;
  }

  const hash = hashApiKey(rawKey);
  const apiKey = await prisma.apiKey.findUnique({
    where: {
      keyHash: hash,
    },
    include: {
      user: true,
      service: true,
    },
  });

  if (!apiKey || apiKey.isRevoked) {
    return null;
  }

  // Update lastUsedAt asynchronously
  prisma.apiKey
    .update({
      where: { id: apiKey.id },
      data: { lastUsedAt: new Date() },
    })
    .catch(() => {});

  return apiKey;
}
