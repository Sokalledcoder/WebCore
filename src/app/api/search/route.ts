import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/search - Full-text search across entries
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");
    const limit = parseInt(searchParams.get("limit") || "50");

    if (!query) {
      return NextResponse.json({ error: "Query is required" }, { status: 400 });
    }

    const searchTerms = query.toLowerCase().split(/\s+/).filter(Boolean);

    // For SQLite, we use LIKE for basic search
    const entries = await db.entry.findMany({
      where: {
        OR: [
          { content: { contains: query } },
          { title: { contains: query } },
          { note: { contains: query } },
        ],
      },
      include: {
        subjects: {
          include: {
            subject: true,
          },
        },
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    // Also search subjects
    const subjects = await db.subject.findMany({
      where: {
        OR: [
          { name: { contains: query } },
          { description: { contains: query } },
        ],
      },
      include: {
        _count: {
          select: { entries: true },
        },
      },
      take: 5,
    });

    // Also search tags
    const tags = await db.tag.findMany({
      where: {
        name: { contains: query },
      },
      include: {
        _count: {
          select: { entries: true },
        },
      },
      take: 5,
    });

    return NextResponse.json({ 
      entries, 
      subjects, 
      tags,
      query, // Return query for highlighting
      searchTerms, // Return split terms for multi-word highlighting
    });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
