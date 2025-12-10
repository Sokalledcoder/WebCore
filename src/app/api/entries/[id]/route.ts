import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/entries/[id] - Get a single entry
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const entry = await db.entry.findUnique({
      where: { id: params.id },
      include: {
        subjects: {
          include: {
            subject: true,
          },
        },
      },
    });

    if (!entry) {
      return NextResponse.json({ error: "Entry not found" }, { status: 404 });
    }

    return NextResponse.json(entry);
  } catch (error) {
    console.error("Failed to fetch entry:", error);
    return NextResponse.json(
      { error: "Failed to fetch entry" },
      { status: 500 }
    );
  }
}

// PATCH /api/entries/[id] - Update an entry
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { content, type, title, note, positionX, positionY, metadata } = body;

    const entry = await db.entry.update({
      where: { id: params.id },
      data: {
        ...(content !== undefined && { content }),
        ...(type !== undefined && { type }),
        ...(title !== undefined && { title }),
        ...(note !== undefined && { note }),
        ...(positionX !== undefined && { positionX }),
        ...(positionY !== undefined && { positionY }),
        ...(metadata !== undefined && { metadata: JSON.stringify(metadata) }),
      },
      include: {
        subjects: {
          include: {
            subject: true,
          },
        },
      },
    });

    return NextResponse.json(entry);
  } catch (error) {
    console.error("Failed to update entry:", error);
    return NextResponse.json(
      { error: "Failed to update entry" },
      { status: 500 }
    );
  }
}

// DELETE /api/entries/[id] - Delete an entry
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await db.entry.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete entry:", error);
    return NextResponse.json(
      { error: "Failed to delete entry" },
      { status: 500 }
    );
  }
}
