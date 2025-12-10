"use client";

import { useCallback, useState } from "react";
import { Upload, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/lib/store";
import { toast } from "@/hooks/use-toast";

interface DropZoneProps {
  children: React.ReactNode;
  subjectId?: string;
  className?: string;
}

export function DropZone({ children, subjectId, className }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const addEntry = useAppStore((state) => state.addEntry);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Check if files are being dragged
    if (e.dataTransfer.types.includes("Files")) {
      setIsDragging(true);
    }
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = Array.from(e.dataTransfer.files);
      const imageFiles = files.filter((file) => file.type.startsWith("image/"));

      if (imageFiles.length === 0) {
        // Check for URLs in the drop
        const text = e.dataTransfer.getData("text/plain");
        if (text && (text.startsWith("http://") || text.startsWith("https://"))) {
          // Create link entry
          try {
            const response = await fetch("/api/entries", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                content: text,
                type: "link",
                subjectId,
              }),
            });
            if (response.ok) {
              const entry = await response.json();
              addEntry(entry);
              toast({ title: "Captured", description: "Link saved" });
            }
          } catch (error) {
            toast({ title: "Error", description: "Failed to save link", variant: "destructive" });
          }
        }
        return;
      }

      setIsUploading(true);

      for (const file of imageFiles) {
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

          if (entryResponse.ok) {
            const entry = await entryResponse.json();
            addEntry(entry);
          }
        } catch (error) {
          console.error("Upload failed:", error);
        }
      }

      setIsUploading(false);
      toast({
        title: "Uploaded",
        description: `${imageFiles.length} image${imageFiles.length > 1 ? "s" : ""} saved`,
      });
    },
    [subjectId, addEntry]
  );

  return (
    <div
      className={cn("relative", className)}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {children}

      {/* Drop overlay */}
      {(isDragging || isUploading) && (
        <div className="absolute inset-0 bg-background/90 backdrop-blur-sm flex items-center justify-center z-50 rounded-lg border-2 border-dashed border-primary">
          <div className="text-center">
            {isUploading ? (
              <>
                <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
                <p className="text-lg font-medium">Uploading...</p>
              </>
            ) : (
              <>
                <Upload className="h-12 w-12 text-primary mx-auto mb-4" />
                <p className="text-lg font-medium">Drop images here</p>
                <p className="text-sm text-muted-foreground">
                  Images will be uploaded and added to your entries
                </p>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
