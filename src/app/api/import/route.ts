import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

interface ImportData {
  version: string;
  exportedAt: string;
  data: {
    subjects: Array<{
      id: string;
      name: string;
      description: string | null;
      color: string;
      parentId: string | null;
      createdAt: string;
      updatedAt: string;
    }>;
    tags: Array<{
      id: string;
      name: string;
      color: string;
      createdAt: string;
    }>;
    entries: Array<{
      id: string;
      type: string;
      content: string;
      title: string | null;
      note: string | null;
      metadata: string | null;
      positionX: number | null;
      positionY: number | null;
      createdAt: string;
      updatedAt: string;
      subjectIds: string[];
      tagIds: string[];
    }>;
    connections: Array<{
      id: string;
      sourceId: string;
      targetId: string;
      label: string | null;
      subjectId: string | null;
      createdAt: string;
    }>;
  };
}

// POST /api/import - Import data from JSON
export async function POST(request: NextRequest) {
  try {
    const importData: ImportData = await request.json();

    if (!importData.version || !importData.data) {
      return NextResponse.json(
        { error: "Invalid import format" },
        { status: 400 }
      );
    }

    const { subjects, tags, entries, connections } = importData.data;
    const stats = { subjects: 0, tags: 0, entries: 0, connections: 0 };

    // Import subjects (handle hierarchy by importing parents first)
    const sortedSubjects = [...subjects].sort((a, b) => {
      if (a.parentId === null && b.parentId !== null) return -1;
      if (a.parentId !== null && b.parentId === null) return 1;
      return 0;
    });

    for (const subject of sortedSubjects) {
      try {
        await db.subject.upsert({
          where: { id: subject.id },
          update: {
            name: subject.name,
            description: subject.description,
            color: subject.color,
            parentId: subject.parentId,
          },
          create: {
            id: subject.id,
            name: subject.name,
            description: subject.description,
            color: subject.color,
            parentId: subject.parentId,
            createdAt: new Date(subject.createdAt),
            updatedAt: new Date(subject.updatedAt),
          },
        });
        stats.subjects++;
      } catch (e) {
        console.error(`Failed to import subject ${subject.id}:`, e);
      }
    }

    // Import tags
    for (const tag of tags) {
      try {
        await db.tag.upsert({
          where: { id: tag.id },
          update: {
            name: tag.name,
            color: tag.color,
          },
          create: {
            id: tag.id,
            name: tag.name,
            color: tag.color,
            createdAt: new Date(tag.createdAt),
          },
        });
        stats.tags++;
      } catch (e) {
        console.error(`Failed to import tag ${tag.id}:`, e);
      }
    }

    // Import entries
    for (const entry of entries) {
      try {
        // First create or update the entry
        await db.entry.upsert({
          where: { id: entry.id },
          update: {
            type: entry.type,
            content: entry.content,
            title: entry.title,
            note: entry.note,
            metadata: entry.metadata,
            positionX: entry.positionX,
            positionY: entry.positionY,
          },
          create: {
            id: entry.id,
            type: entry.type,
            content: entry.content,
            title: entry.title,
            note: entry.note,
            metadata: entry.metadata,
            positionX: entry.positionX,
            positionY: entry.positionY,
            createdAt: new Date(entry.createdAt),
            updatedAt: new Date(entry.updatedAt),
          },
        });

        // Link to subjects
        for (const subjectId of entry.subjectIds) {
          try {
            await db.entrySubject.upsert({
              where: {
                entryId_subjectId: { entryId: entry.id, subjectId },
              },
              update: {},
              create: { entryId: entry.id, subjectId },
            });
          } catch {}
        }

        // Link to tags
        for (const tagId of entry.tagIds) {
          try {
            await db.entryTag.upsert({
              where: {
                entryId_tagId: { entryId: entry.id, tagId },
              },
              update: {},
              create: { entryId: entry.id, tagId },
            });
          } catch {}
        }

        stats.entries++;
      } catch (e) {
        console.error(`Failed to import entry ${entry.id}:`, e);
      }
    }

    // Import connections
    for (const connection of connections) {
      try {
        await db.entryConnection.upsert({
          where: { id: connection.id },
          update: {
            sourceId: connection.sourceId,
            targetId: connection.targetId,
            label: connection.label,
            subjectId: connection.subjectId,
          },
          create: {
            id: connection.id,
            sourceId: connection.sourceId,
            targetId: connection.targetId,
            label: connection.label,
            subjectId: connection.subjectId,
            createdAt: new Date(connection.createdAt),
          },
        });
        stats.connections++;
      } catch (e) {
        console.error(`Failed to import connection ${connection.id}:`, e);
      }
    }

    return NextResponse.json({
      success: true,
      message: "Import completed",
      stats,
    });
  } catch (error) {
    console.error("Import failed:", error);
    return NextResponse.json(
      { error: "Failed to import data" },
      { status: 500 }
    );
  }
}
