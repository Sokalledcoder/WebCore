import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/connections?subjectId=... - Get connections for a subject's mind map
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const subjectId = searchParams.get("subjectId");

    const connections = await db.entryConnection.findMany({
      where: subjectId ? { subjectId } : undefined,
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json(connections);
  } catch (error) {
    console.error("Failed to fetch connections:", error);
    return NextResponse.json(
      { error: "Failed to fetch connections" },
      { status: 500 }
    );
  }
}

// POST /api/connections - Create a connection between entries
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sourceId, targetId, label, subjectId } = body;

    if (!sourceId || !targetId) {
      return NextResponse.json(
        { error: "sourceId and targetId are required" },
        { status: 400 }
      );
    }

    // Check if connection already exists
    const existing = await db.entryConnection.findFirst({
      where: { sourceId, targetId, subjectId },
    });

    if (existing) {
      // Update the label if provided
      if (label !== undefined) {
        const updated = await db.entryConnection.update({
          where: { id: existing.id },
          data: { label },
        });
        return NextResponse.json(updated);
      }
      return NextResponse.json(existing);
    }

    const connection = await db.entryConnection.create({
      data: {
        sourceId,
        targetId,
        label,
        subjectId,
      },
    });

    return NextResponse.json(connection, { status: 201 });
  } catch (error) {
    console.error("Failed to create connection:", error);
    return NextResponse.json(
      { error: "Failed to create connection" },
      { status: 500 }
    );
  }
}

// DELETE /api/connections - Delete a connection
export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, sourceId, targetId, subjectId } = body;

    if (id) {
      await db.entryConnection.delete({ where: { id } });
    } else if (sourceId && targetId) {
      await db.entryConnection.deleteMany({
        where: { sourceId, targetId, subjectId },
      });
    } else {
      return NextResponse.json(
        { error: "id or sourceId+targetId required" },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete connection:", error);
    return NextResponse.json(
      { error: "Failed to delete connection" },
      { status: 500 }
    );
  }
}
