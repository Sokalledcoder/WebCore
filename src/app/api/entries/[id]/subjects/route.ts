import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// POST /api/entries/[id]/subjects - Add entry to a subject
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { subjectId } = body;

    if (!subjectId) {
      return NextResponse.json(
        { error: "Subject ID is required" },
        { status: 400 }
      );
    }

    // Check if relation already exists
    const existing = await db.entrySubject.findUnique({
      where: {
        entryId_subjectId: {
          entryId: params.id,
          subjectId,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Entry is already in this subject" },
        { status: 400 }
      );
    }

    await db.entrySubject.create({
      data: {
        entryId: params.id,
        subjectId,
      },
    });

    // Return updated entry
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

    return NextResponse.json(entry);
  } catch (error) {
    console.error("Failed to add entry to subject:", error);
    return NextResponse.json(
      { error: "Failed to add entry to subject" },
      { status: 500 }
    );
  }
}

// DELETE /api/entries/[id]/subjects - Remove entry from a subject
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(request.url);
    const subjectId = searchParams.get("subjectId");

    if (!subjectId) {
      return NextResponse.json(
        { error: "Subject ID is required" },
        { status: 400 }
      );
    }

    await db.entrySubject.delete({
      where: {
        entryId_subjectId: {
          entryId: params.id,
          subjectId,
        },
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to remove entry from subject:", error);
    return NextResponse.json(
      { error: "Failed to remove entry from subject" },
      { status: 500 }
    );
  }
}
