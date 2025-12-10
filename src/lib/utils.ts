import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Extract multiple URLs from a string (for multi-link paste)
 */
export function extractUrls(text: string): string[] {
  const urlRegex = /(https?:\/\/[^\s<>"{}|\\^`[\]]+)/gi;
  const matches = text.match(urlRegex);
  return matches ? Array.from(new Set(matches)) : [];
}

/**
 * Parse input to separate URL from accompanying note text
 * e.g., "https://example.com this is my note" => { url: "https://...", note: "this is my note" }
 * e.g., "Check this out https://example.com really cool" => { url: "https://...", note: "Check this out really cool" }
 */
export function parseUrlWithNote(text: string): { url: string; note: string | null } | null {
  const urls = extractUrls(text);
  if (urls.length !== 1) return null; // Only works for single URL inputs
  
  const url = urls[0];
  // Remove the URL from the text to get the note
  const noteText = text
    .replace(url, "")
    .trim()
    .replace(/\s+/g, " "); // Clean up extra whitespace
  
  return {
    url,
    note: noteText || null,
  };
}

/**
 * Determine entry type from content
 */
export function detectEntryType(content: string): "link" | "text" | "image" {
  const trimmed = content.trim();
  
  // Check if it's a URL
  try {
    const url = new URL(trimmed);
    if (url.protocol === "http:" || url.protocol === "https:") {
      // Check if it's an image URL
      const imageExtensions = [".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg", ".bmp"];
      const pathname = url.pathname.toLowerCase();
      if (imageExtensions.some((ext) => pathname.endsWith(ext))) {
        return "image";
      }
      return "link";
    }
  } catch {
    // Not a URL
  }
  
  return "text";
}

/**
 * Format relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 1) + "…";
}

/**
 * Generate a display title for an entry
 */
export function getEntryDisplayTitle(entry: {
  type: string;
  content: string;
  title: string | null;
}): string {
  if (entry.title) return entry.title;

  if (entry.type === "link") {
    try {
      const url = new URL(entry.content);
      return url.hostname + url.pathname;
    } catch {
      return entry.content;
    }
  }

  return truncate(entry.content, 60);
}

/**
 * Highlight search terms in text
 * Returns an array of segments with highlight flags
 */
export function highlightText(
  text: string,
  searchQuery: string
): { text: string; highlight: boolean }[] {
  if (!searchQuery || !text) {
    return [{ text, highlight: false }];
  }

  const terms = searchQuery.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) {
    return [{ text, highlight: false }];
  }

  // Create regex pattern for all terms
  const pattern = new RegExp(
    `(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`,
    "gi"
  );

  const segments: { text: string; highlight: boolean }[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    // Add non-matching text before this match
    if (match.index > lastIndex) {
      segments.push({
        text: text.slice(lastIndex, match.index),
        highlight: false,
      });
    }

    // Add the matching text
    segments.push({
      text: match[0],
      highlight: true,
    });

    lastIndex = pattern.lastIndex;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    segments.push({
      text: text.slice(lastIndex),
      highlight: false,
    });
  }

  return segments.length > 0 ? segments : [{ text, highlight: false }];
}
