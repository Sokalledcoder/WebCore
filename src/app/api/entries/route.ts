import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/entries - List entries with optional filters
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const subjectId = searchParams.get("subjectId");
    const query = searchParams.get("q");
    const limit = parseInt(searchParams.get("limit") || "50");
    const offset = parseInt(searchParams.get("offset") || "0");

    const where: any = {};

    // Filter by subject
    if (subjectId) {
      where.subjects = {
        some: { subjectId },
      };
    }

    // Search in content, title, and note
    if (query) {
      where.OR = [
        { content: { contains: query } },
        { title: { contains: query } },
        { note: { contains: query } },
      ];
    }

    const entries = await db.entry.findMany({
      where,
      include: {
        subjects: {
          include: {
            subject: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    });

    return NextResponse.json(entries);
  } catch (error) {
    console.error("Failed to fetch entries:", error);
    return NextResponse.json(
      { error: "Failed to fetch entries" },
      { status: 500 }
    );
  }
}

// POST /api/entries - Create a new entry
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    let { content, type, title, note, subjectId, metadata } = body;

    if (!content || !type) {
      return NextResponse.json(
        { error: "Content and type are required" },
        { status: 400 }
      );
    }

    // For link entries, fetch metadata if not provided
    if (type === "link" && !title) {
      try {
        const baseUrl = new URL(request.url);
        const metadataUrl = `${baseUrl.origin}/api/metadata?url=${encodeURIComponent(content)}`;
        const metaResponse = await fetch(metadataUrl);
        
        if (metaResponse.ok) {
          const linkMeta = await metaResponse.json();
          if (linkMeta.title) {
            title = linkMeta.title;
          }
          // Store favicon and other metadata
          metadata = {
            ...metadata,
            favicon: linkMeta.favicon,
            description: linkMeta.description,
            image: linkMeta.image,
          };
        }
      } catch (metaError) {
        console.error("Failed to fetch metadata:", metaError);
        // Continue without metadata
      }
    }

    const entry = await db.entry.create({
      data: {
        content,
        type,
        title,
        note,
        metadata: metadata ? JSON.stringify(metadata) : null,
        subjects: subjectId
          ? {
              create: {
                subjectId,
              },
            }
          : undefined,
      },
      include: {
        subjects: {
          include: {
            subject: true,
          },
        },
      },
    });

    return NextResponse.json(entry, { status: 201 });
  } catch (error) {
    console.error("Failed to create entry:", error);
    return NextResponse.json(
      { error: "Failed to create entry" },
      { status: 500 }
    );
  }
}
