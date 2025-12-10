"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Send, Link, Type, Image, Loader2, ImagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { VoiceInput } from "@/components/VoiceInput";
import { useAppStore } from "@/lib/store";
import { cn, extractUrls, detectEntryType, parseUrlWithNote } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

interface QuickCaptureProps {
  className?: string;
  subjectId?: string;
}

export function QuickCapture({ className, subjectId }: QuickCaptureProps) {
  const [input, setInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const addEntry = useAppStore((state) => state.addEntry);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();
      const trimmed = input.trim();
      if (!trimmed || isSubmitting) return;

      setIsSubmitting(true);

      try {
        // Check for multiple URLs
        const urls = extractUrls(trimmed);

        if (urls.length > 1) {
          // Multi-link mode: create an entry for each URL
          for (const url of urls) {
            const response = await fetch("/api/entries", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                content: url,
                type: "link",
                subjectId,
              }),
            });

            if (response.ok) {
              const entry = await response.json();
              addEntry(entry);
            }
          }
          toast({
            title: "Added",
            description: `${urls.length} links captured`,
          });
        } else {
          // Single entry mode - check if it's a URL with accompanying note
          const parsed = parseUrlWithNote(trimmed);
          
          let content: string;
          let type: "link" | "text" | "image";
          let note: string | undefined;
          
          if (parsed) {
            // URL with optional note text
            content = parsed.url;
            type = detectEntryType(parsed.url);
            note = parsed.note || undefined;
          } else {
            // Plain text or pure URL
            content = trimmed;
            type = detectEntryType(trimmed);
          }
          
          const response = await fetch("/api/entries", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              content,
              type,
              note,
              subjectId,
            }),
          });

          if (!response.ok) {
            throw new Error("Failed to create entry");
          }

          const entry = await response.json();
          addEntry(entry);
          toast({
            title: "Captured",
            description: type === "link" ? "Link saved" : "Note saved",
          });
        }

        setInput("");
        inputRef.current?.focus();
      } catch (error) {
        console.error("Failed to create entry:", error);
        toast({
          title: "Error",
          description: "Failed to save. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    [input, isSubmitting, subjectId, addEntry]
  );

  const handleVoiceTranscription = useCallback((text: string) => {
    setInput((prev) => (prev ? `${prev} ${text}` : text));
    inputRef.current?.focus();
  }, []);

  const handleImageUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      setIsUploading(true);
      try {
        // Upload the file
        const formData = new FormData();
        formData.append("file", file);

        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!uploadResponse.ok) {
          const error = await uploadResponse.json();
          throw new Error(error.error || "Upload failed");
        }

        const { url } = await uploadResponse.json();

        // Create an entry for the uploaded image
        const entryResponse = await fetch("/api/entries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            content: url,
            type: "image",
            title: file.name,
            subjectId,
          }),
        });

        if (!entryResponse.ok) {
          throw new Error("Failed to create entry");
        }

        const entry = await entryResponse.json();
        addEntry(entry);
        toast({
          title: "Uploaded",
          description: "Image saved",
        });
      } catch (error) {
        console.error("Image upload failed:", error);
        toast({
          title: "Error",
          description: error instanceof Error ? error.message : "Upload failed",
          variant: "destructive",
        });
      } finally {
        setIsUploading(false);
        // Reset file input
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    },
    [subjectId, addEntry]
  );

  // Detect content type for icon display
  const contentType = input.trim() ? detectEntryType(input) : null;
  const hasMultipleUrls = extractUrls(input).length > 1;

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "flex items-center gap-2 p-2 bg-card border border-border rounded-lg",
        className
      )}
    >
      <VoiceInput
        onTranscription={handleVoiceTranscription}
        disabled={isSubmitting || isUploading}
      />

      {/* Hidden file input for image upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
      />
      
      {/* Image upload button */}
      <Button
        type="button"
        size="icon"
        variant="ghost"
        onClick={() => fileInputRef.current?.click()}
        disabled={isSubmitting || isUploading}
        className="shrink-0"
        title="Upload image"
      >
        {isUploading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <ImagePlus className="h-4 w-4" />
        )}
      </Button>

      <div className="relative flex-1">
        <Input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type, paste links, or use voice..."
          className="pr-10 bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
          disabled={isSubmitting}
        />
        {contentType && (
          <div className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground">
            {contentType === "link" && (
              <Link className="h-4 w-4" />
            )}
            {contentType === "text" && (
              <Type className="h-4 w-4" />
            )}
            {contentType === "image" && (
              <Image className="h-4 w-4" />
            )}
          </div>
        )}
      </div>

      {hasMultipleUrls && (
        <span className="text-xs text-muted-foreground whitespace-nowrap">
          {extractUrls(input).length} links
        </span>
      )}

      <Button
        type="submit"
        size="icon"
        variant="ghost"
        disabled={!input.trim() || isSubmitting || isUploading}
        className="shrink-0"
      >
        {isSubmitting ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
      </Button>
    </form>
  );
}
