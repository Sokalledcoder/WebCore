import { NextRequest, NextResponse } from "next/server";

export interface LinkMetadata {
  title: string | null;
  description: string | null;
  favicon: string | null;
  image: string | null;
}

// GET /api/metadata?url=... - Fetch metadata for a URL
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const url = searchParams.get("url");

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    // Validate URL
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url);
    } catch {
      return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
    }

    // Fetch the page
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; WebCore/1.0; +https://webcore.local)",
        "Accept": "text/html,application/xhtml+xml",
      },
      signal: AbortSignal.timeout(5000), // 5 second timeout
    });

    if (!response.ok) {
      // Return basic metadata even if fetch fails
      return NextResponse.json({
        title: null,
        description: null,
        favicon: `${parsedUrl.origin}/favicon.ico`,
        image: null,
      });
    }

    const html = await response.text();
    
    // Parse metadata from HTML
    const metadata = parseHtmlMetadata(html, parsedUrl);

    return NextResponse.json(metadata);
  } catch (error) {
    console.error("Metadata fetch error:", error);
    
    // Return null metadata on error
    try {
      const url = new URL(request.url).searchParams.get("url");
      if (url) {
        const parsedUrl = new URL(url);
        return NextResponse.json({
          title: null,
          description: null,
          favicon: `${parsedUrl.origin}/favicon.ico`,
          image: null,
        });
      }
    } catch {}
    
    return NextResponse.json({
      title: null,
      description: null,
      favicon: null,
      image: null,
    });
  }
}

function parseHtmlMetadata(html: string, baseUrl: URL): LinkMetadata {
  // Extract title
  let title: string | null = null;
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  if (titleMatch) {
    title = decodeHtmlEntities(titleMatch[1].trim());
  }
  
  // Try og:title if no title found
  if (!title) {
    const ogTitle = getMetaContent(html, 'og:title');
    if (ogTitle) title = ogTitle;
  }

  // Extract description
  let description = getMetaContent(html, 'description') || 
                    getMetaContent(html, 'og:description');

  // Extract favicon
  let favicon: string | null = null;
  
  // Check for link rel="icon"
  const iconMatch = html.match(/<link[^>]*rel=["'](?:shortcut )?icon["'][^>]*href=["']([^"']+)["']/i) ||
                    html.match(/<link[^>]*href=["']([^"']+)["'][^>]*rel=["'](?:shortcut )?icon["']/i);
  
  if (iconMatch) {
    favicon = resolveUrl(iconMatch[1], baseUrl);
  } else {
    // Fallback to /favicon.ico
    favicon = `${baseUrl.origin}/favicon.ico`;
  }

  // Extract og:image
  let image = getMetaContent(html, 'og:image');
  if (image) {
    image = resolveUrl(image, baseUrl);
  }

  return { title, description, favicon, image };
}

function getMetaContent(html: string, name: string): string | null {
  // Check for name="..." or property="..."
  const regex = new RegExp(
    `<meta[^>]*(?:name|property)=["']${name}["'][^>]*content=["']([^"']+)["']|` +
    `<meta[^>]*content=["']([^"']+)["'][^>]*(?:name|property)=["']${name}["']`,
    'i'
  );
  const match = html.match(regex);
  if (match) {
    return decodeHtmlEntities((match[1] || match[2]).trim());
  }
  return null;
}

function resolveUrl(url: string, baseUrl: URL): string {
  if (url.startsWith('//')) {
    return `${baseUrl.protocol}${url}`;
  }
  if (url.startsWith('/')) {
    return `${baseUrl.origin}${url}`;
  }
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  return `${baseUrl.origin}/${url}`;
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}
