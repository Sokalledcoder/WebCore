"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Link2, FileText, ImageIcon, ExternalLink, Trash2, Tag, Plus, Map } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { HighlightedText } from "@/components/HighlightedText";
import { useAppStore, Entry, Subject } from "@/lib/store";
import { cn, formatRelativeTime, getEntryDisplayTitle, truncate } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

interface EntryCardProps {
  entry: Entry;
  className?: string;
}

interface EntryMetadata {
  favicon?: string;
  description?: string;
  image?: string;
}

export function EntryCard({ entry, className }: EntryCardProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAddingSubject, setIsAddingSubject] = useState(false);
  const removeEntry = useAppStore((state) => state.removeEntry);
  const subjects = useAppStore((state) => state.subjects);
  const updateEntry = useAppStore((state) => state.updateEntry);
  const searchQuery = useAppStore((state) => state.searchQuery);
  
  // Parse metadata
  const metadata: EntryMetadata | null = useMemo(() => {
    if (entry.metadata) {
      try {
        return JSON.parse(entry.metadata);
      } catch {
        return null;
      }
    }
    return null;
  }, [entry.metadata]);
  
  // Get subjects not already assigned to this entry
  const availableSubjects = subjects.filter(
    (s) => !entry.subjects.some((es) => es.subject.id === s.id)
  );

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/entries/${entry.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete");
      }

      removeEntry(entry.id);
      toast({ title: "Deleted", description: "Entry removed" });
    } catch (error) {
      console.error("Failed to delete entry:", error);
      toast({
        title: "Error",
        description: "Failed to delete entry",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
    }
  };

  const handleAddSubject = async (subjectId: string) => {
    try {
      const response = await fetch(`/api/entries/${entry.id}/subjects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subjectId }),
      });

      if (!response.ok) throw new Error("Failed to add subject");

      const updatedEntry = await response.json();
      updateEntry(updatedEntry);
      toast({ title: "Added", description: "Subject assigned" });
      setIsAddingSubject(false);
    } catch (error) {
      toast({ title: "Error", description: "Failed to add subject", variant: "destructive" });
    }
  };

  const TypeIcon = {
    link: Link2,
    text: FileText,
    image: ImageIcon,
  }[entry.type];

  const displayTitle = getEntryDisplayTitle(entry);
  
  // Get favicon URL for links
  const faviconUrl = entry.type === "link" && metadata?.favicon ? metadata.favicon : null;

  return (
    <>
      <Card
        className={cn(
          "group relative hover:border-muted-foreground/50 transition-colors",
          className
        )}
      >
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            {/* Icon or Favicon */}
            <div className="p-2 rounded-md bg-secondary shrink-0">
              {faviconUrl ? (
                <img 
                  src={faviconUrl} 
                  alt="" 
                  className="h-4 w-4"
                  onError={(e) => {
                    // Fallback to icon if favicon fails to load
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                  }}
                />
              ) : null}
              <TypeIcon className={cn("h-4 w-4 text-muted-foreground", faviconUrl && "hidden")} />
            </div>

            <div className="flex-1 min-w-0">
              {/* Title - clickable to entry detail */}
              <div className="flex items-center gap-2">
                <Link 
                  href={`/entry/${entry.id}`}
                  className="font-medium hover:underline truncate flex-1"
                >
                  <HighlightedText text={displayTitle} query={searchQuery} />
                </Link>
                {entry.type === "link" && (
                  <a
                    href={entry.content}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-foreground"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              {entry.note && (
                <p className="text-sm text-muted-foreground mt-1">
                  <HighlightedText text={truncate(entry.note, 100)} query={searchQuery} />
                </p>
              )}

              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span className="text-xs text-muted-foreground">
                  {formatRelativeTime(new Date(entry.createdAt))}
                </span>

                {/* Subject tags */}
                {entry.subjects.map(({ subject }) => (
                  <Link
                    key={subject.id}
                    href={`/subject/${subject.id}`}
                    className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-sm hover:opacity-80"
                    style={{ backgroundColor: `${subject.color}20`, color: subject.color }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Tag className="h-2.5 w-2.5" />
                    {subject.name}
                  </Link>
                ))}
                
                {/* Add subject button - inline */}
                {availableSubjects.length > 0 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsAddingSubject(true);
                    }}
                    className="inline-flex items-center gap-0.5 text-xs text-muted-foreground hover:text-foreground px-1.5 py-0.5 rounded-sm hover:bg-secondary"
                  >
                    <Plus className="h-2.5 w-2.5" />
                    tag
                  </button>
                )}

                {/* Mind map link if entry has subjects */}
                {entry.subjects.length > 0 && (
                  <Link
                    href={`/subject/${entry.subjects[0].subject.id}/map`}
                    className="inline-flex items-center gap-0.5 text-xs text-muted-foreground hover:text-foreground px-1.5 py-0.5 rounded-sm hover:bg-secondary"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Map className="h-2.5 w-2.5" />
                    map
                  </Link>
                )}
              </div>
            </div>

            <div className="opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsDeleteDialogOpen(true);
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Delete confirmation dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Entry</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this entry? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add subject dialog */}
      <Dialog open={isAddingSubject} onOpenChange={setIsAddingSubject}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add to Subject</DialogTitle>
            <DialogDescription>
              Choose a subject to add this entry to.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2 py-4">
            {availableSubjects.map((subject) => (
              <button
                key={subject.id}
                onClick={() => handleAddSubject(subject.id)}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-secondary text-left transition-colors"
              >
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: subject.color }}
                />
                <span className="font-medium">{subject.name}</span>
              </button>
            ))}
            {availableSubjects.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No more subjects available. Create a new subject first.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
