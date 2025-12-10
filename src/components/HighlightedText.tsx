"use client";

import { highlightText } from "@/lib/utils";

interface HighlightedTextProps {
  text: string;
  query: string;
  className?: string;
}

export function HighlightedText({ text, query, className }: HighlightedTextProps) {
  if (!query || !text) {
    return <span className={className}>{text}</span>;
  }

  const segments = highlightText(text, query);

  return (
    <span className={className}>
      {segments.map((segment, i) =>
        segment.highlight ? (
          <mark
            key={i}
            className="bg-yellow-500/30 text-inherit rounded-sm px-0.5"
          >
            {segment.text}
          </mark>
        ) : (
          <span key={i}>{segment.text}</span>
        )
      )}
    </span>
  );
}
