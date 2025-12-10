import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/export - Export all data as JSON
export async function GET() {
  try {
    // Fetch all data
    const entries = await db.entry.findMany({
      include: {
        subjects: { include: { subject: true } },
        tags: { include: { tag: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    const subjects = await db.subject.findMany({
      include: {
        parent: true,
        children: true,
      },
      orderBy: { createdAt: "asc" },
    });

    const tags = await db.tag.findMany({
      orderBy: { name: "asc" },
    });

    const connections = await db.entryConnection.findMany();

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const exportData: Record<string, any> = {
      version: "1.0",
      exportedAt: new Date().toISOString(),
      data: {
        subjects: subjects.map((s) => ({
          id: s.id,
          name: s.name,
          description: s.description,
          color: s.color,
          parentId: s.parentId,
          createdAt: s.createdAt,
          updatedAt: s.updatedAt,
        })),
        tags: tags.map((t) => ({
          id: t.id,
          name: t.name,
          color: t.color,
          createdAt: t.createdAt,
        })),
        entries: entries.map((e) => ({
          id: e.id,
          type: e.type,
          content: e.content,
          title: e.title,
          note: e.note,
          metadata: e.metadata,
          positionX: e.positionX,
          positionY: e.positionY,
          createdAt: e.createdAt,
          updatedAt: e.updatedAt,
          subjectIds: e.subjects.map((s) => s.subject.id),
          tagIds: e.tags.map((t) => t.tag.id),
        })),
        connections: connections.map((c) => ({
          id: c.id,
          sourceId: c.sourceId,
          targetId: c.targetId,
          label: c.label,
          subjectId: c.subjectId,
          createdAt: c.createdAt,
        })),
      },
    };

    // Return as downloadable JSON file
    return new NextResponse(JSON.stringify(exportData, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="webcore-export-${new Date().toISOString().split("T")[0]}.json"`,
      },
    });
  } catch (error) {
    console.error("Export failed:", error);
    return NextResponse.json(
      { error: "Failed to export data" },
      { status: 500 }
    );
  }
}
