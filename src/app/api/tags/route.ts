import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/tags - Get all tags
export async function GET() {
  try {
    const tags = await db.tag.findMany({
      orderBy: { name: "asc" },
      include: {
        _count: { select: { entries: true } },
      },
    });

    return NextResponse.json(tags);
  } catch (error) {
    console.error("Failed to fetch tags:", error);
    return NextResponse.json(
      { error: "Failed to fetch tags" },
      { status: 500 }
    );
  }
}

// POST /api/tags - Create a new tag
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, color } = body;

    if (!name) {
      return NextResponse.json(
        { error: "Name is required" },
        { status: 400 }
      );
    }

    // Check if tag already exists
    const existing = await db.tag.findUnique({ where: { name } });
    if (existing) {
      return NextResponse.json(existing);
    }

    const tag = await db.tag.create({
      data: {
        name,
        color: color || "#6b7280",
      },
    });

    return NextResponse.json(tag, { status: 201 });
  } catch (error) {
    console.error("Failed to create tag:", error);
    return NextResponse.json(
      { error: "Failed to create tag" },
      { status: 500 }
    );
  }
}
