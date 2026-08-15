import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    const userId = user?.id || (await prisma.user.findFirst())?.id;

    if (!userId) {
      return NextResponse.json({ statusPages: [] });
    }

    const statusPages = await prisma.statusPage.findMany({
      where: { userId },
      include: {
        services: {
          include: { service: true },
          orderBy: { displayOrder: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ statusPages });
  } catch (error) {
    console.error("GET /api/status error:", error);
    return NextResponse.json({ error: "Failed to fetch status pages" }, { status: 500 });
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
    const { title, slug, description, isPublic, serviceIds } = body;

    if (!title || !slug) {
      return NextResponse.json({ error: "Title and slug are required" }, { status: 400 });
    }

    const cleanSlug = slug.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "");

    const existing = await prisma.statusPage.findUnique({ where: { slug: cleanSlug } });
    if (existing) {
      return NextResponse.json({ error: "Slug is already taken" }, { status: 409 });
    }

    const statusPage = await prisma.statusPage.create({
      data: {
        userId,
        title: title.trim(),
        slug: cleanSlug,
        description: description?.trim() || null,
        isPublic: isPublic ?? true,
        services: {
          create: (serviceIds || []).map((id: string, index: number) => ({
            serviceId: id,
            displayOrder: index,
          })),
        },
      },
      include: {
        services: { include: { service: true } },
      },
    });

    return NextResponse.json({ success: true, statusPage });
  } catch (error: any) {
    console.error("POST /api/status error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create status page" },
      { status: 500 }
    );
  }
}
