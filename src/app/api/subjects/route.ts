import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/subjects - List all subjects with hierarchy
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parentId = searchParams.get("parentId");
    const flat = searchParams.get("flat") === "true";

    if (flat) {
      // Return flat list of all subjects
      const subjects = await db.subject.findMany({
        orderBy: { name: "asc" },
        include: {
          _count: { select: { entries: true } },
          parent: true,
        },
      });
      return NextResponse.json(subjects);
    }

    // Return hierarchical structure (only root subjects by default)
    const subjects = await db.subject.findMany({
      where: parentId ? { parentId } : { parentId: null },
      orderBy: { name: "asc" },
      include: {
        _count: { select: { entries: true } },
        children: {
          include: {
            _count: { select: { entries: true } },
            children: {
              include: {
                _count: { select: { entries: true } },
              },
            },
          },
        },
      },
    });

    return NextResponse.json(subjects);
  } catch (error) {
    console.error("Failed to fetch subjects:", error);
    return NextResponse.json(
      { error: "Failed to fetch subjects" },
      { status: 500 }
    );
  }
}

// POST /api/subjects - Create a new subject (optionally as subcategory)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, color, parentId } = body;

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    // If parentId is provided, verify it exists
    if (parentId) {
      const parent = await db.subject.findUnique({ where: { id: parentId } });
      if (!parent) {
        return NextResponse.json({ error: "Parent subject not found" }, { status: 404 });
      }
    }

    const subject = await db.subject.create({
      data: {
        name,
        description,
        color: color || "#525252",
        parentId,
      },
      include: {
        _count: { select: { entries: true } },
        parent: true,
        children: true,
      },
    });

    return NextResponse.json(subject, { status: 201 });
  } catch (error) {
    console.error("Failed to create subject:", error);
    return NextResponse.json(
      { error: "Failed to create subject" },
      { status: 500 }
    );
  }
}
