"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ExternalLink,
  Trash2,
  Save,
  Link2,
  FileText,
  ImageIcon,
  Tag,
  Plus,
  X,
  Map,
  Calendar,
  Clock,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useAppStore, Entry, Subject } from "@/lib/store";
import { cn, formatRelativeTime } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

interface EntryMetadata {
  favicon?: string;
  description?: string;
  image?: string;
}

export default function EntryDetailPage() {
  const params = useParams();
  const router = useRouter();
  const entryId = params.id as string;

  const [entry, setEntry] = useState<Entry | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isAddSubjectOpen, setIsAddSubjectOpen] = useState(false);

  // Editable fields
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [hasChanges, setHasChanges] = useState(false);

  const subjects = useAppStore((state) => state.subjects);
  const removeEntry = useAppStore((state) => state.removeEntry);
  const updateEntry = useAppStore((state) => state.updateEntry);
  const fetchSubjects = useAppStore((state) => state.fetchSubjects);

  // Parse metadata
  const metadata: EntryMetadata | null = entry?.metadata
    ? JSON.parse(entry.metadata)
    : null;

  // Fetch entry
  useEffect(() => {
    const fetchEntry = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`/api/entries/${entryId}`);
        if (response.ok) {
          const data = await response.json();
          setEntry(data);
          setTitle(data.title || "");
          setNote(data.note || "");
        } else {
          router.push("/");
        }
      } catch (error) {
        console.error("Failed to fetch entry:", error);
        router.push("/");
      } finally {
        setIsLoading(false);
      }
    };

    fetchEntry();
    fetchSubjects();
  }, [entryId, router, fetchSubjects]);

  // Track changes
  useEffect(() => {
    if (entry) {
      const titleChanged = title !== (entry.title || "");
      const noteChanged = note !== (entry.note || "");
      setHasChanges(titleChanged || noteChanged);
    }
  }, [title, note, entry]);

  // Save changes
  const handleSave = useCallback(async () => {
    if (!entry || !hasChanges) return;

    setIsSaving(true);
    try {
      const response = await fetch(`/api/entries/${entry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title || null,
          note: note || null,
        }),
      });

      if (!response.ok) throw new Error("Failed to save");

      const updated = await response.json();
      setEntry(updated);
      updateEntry(updated);
      setHasChanges(false);
      toast({ title: "Saved", description: "Changes saved successfully" });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save changes",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  }, [entry, title, note, hasChanges, updateEntry]);

  // Delete entry
  const handleDelete = async () => {
    if (!entry) return;

    try {
      const response = await fetch(`/api/entries/${entry.id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete");

      removeEntry(entry.id);
      toast({ title: "Deleted", description: "Entry removed" });
      router.push("/");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete entry",
        variant: "destructive",
      });
    }
  };

  // Add subject
  const handleAddSubject = async (subjectId: string) => {
    if (!entry) return;

    try {
      const response = await fetch(`/api/entries/${entry.id}/subjects`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subjectId }),
      });

      if (!response.ok) throw new Error("Failed to add subject");

      const updated = await response.json();
      setEntry(updated);
      updateEntry(updated);
      setIsAddSubjectOpen(false);
      toast({ title: "Added", description: "Subject assigned" });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add subject",
        variant: "destructive",
      });
    }
  };

  // Remove subject
  const handleRemoveSubject = async (subjectId: string) => {
    if (!entry) return;

    try {
      const response = await fetch(`/api/entries/${entry.id}/subjects`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subjectId }),
      });

      if (!response.ok) throw new Error("Failed to remove subject");

      const updated = await response.json();
      setEntry(updated);
      updateEntry(updated);
      toast({ title: "Removed", description: "Subject removed" });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to remove subject",
        variant: "destructive",
      });
    }
  };

  // Available subjects (not already assigned)
  const availableSubjects = subjects.filter(
    (s) => !entry?.subjects.some((es) => es.subject.id === s.id)
  );

  const TypeIcon = entry
    ? { link: Link2, text: FileText, image: ImageIcon }[entry.type]
    : Link2;

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!entry) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <p className="text-muted-foreground">Entry not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="p-2 rounded-md bg-secondary">
              {metadata?.favicon ? (
                <img src={metadata.favicon} alt="" className="h-4 w-4" />
              ) : (
                <TypeIcon className="h-4 w-4 text-muted-foreground" />
              )}
            </div>
            <span className="text-sm text-muted-foreground capitalize">
              {entry.type}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {hasChanges && (
              <Button onClick={handleSave} disabled={isSaving} size="sm">
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Save
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-destructive"
              onClick={() => setIsDeleteDialogOpen(true)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Title */}
        <div className="mb-6">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Add a title..."
            className="text-2xl font-bold bg-transparent border-0 border-b border-transparent hover:border-border focus-visible:border-border focus-visible:ring-0 rounded-none px-0 h-auto py-2"
          />
        </div>

        {/* Content display based on type */}
        {entry.type === "link" && (
          <Card className="mb-6">
            <CardContent className="p-4">
              <a
                href={entry.content}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 text-primary hover:underline break-all"
              >
                <ExternalLink className="h-4 w-4 shrink-0" />
                {entry.content}
              </a>
              {metadata?.description && (
                <p className="text-sm text-muted-foreground mt-2">
                  {metadata.description}
                </p>
              )}
              {metadata?.image && (
                <img
                  src={metadata.image}
                  alt=""
                  className="mt-4 rounded-lg max-h-64 object-cover"
                />
              )}
            </CardContent>
          </Card>
        )}

        {entry.type === "text" && (
          <Card className="mb-6">
            <CardContent className="p-4">
              <p className="whitespace-pre-wrap">{entry.content}</p>
            </CardContent>
          </Card>
        )}

        {entry.type === "image" && (
          <Card className="mb-6">
            <CardContent className="p-4">
              <img
                src={entry.content}
                alt={entry.title || "Image"}
                className="rounded-lg max-w-full"
              />
            </CardContent>
          </Card>
        )}

        {/* Notes */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-muted-foreground mb-2 flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Notes
          </h3>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add notes about this entry..."
            className="w-full min-h-[150px] p-4 bg-card border border-border rounded-lg resize-y focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <Separator className="my-6" />

        {/* Subjects */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-2">
            <Tag className="h-4 w-4" />
            Subjects
          </h3>
          <div className="flex flex-wrap gap-2">
            {entry.subjects.map(({ subject }) => (
              <div
                key={subject.id}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm"
                style={{
                  backgroundColor: `${subject.color}20`,
                  color: subject.color,
                }}
              >
                <Link href={`/subject/${subject.id}`} className="hover:underline">
                  {subject.name}
                </Link>
                <button
                  onClick={() => handleRemoveSubject(subject.id)}
                  className="hover:opacity-70"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            <button
              onClick={() => setIsAddSubjectOpen(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm border border-dashed border-border text-muted-foreground hover:text-foreground hover:border-foreground transition-colors"
            >
              <Plus className="h-3 w-3" />
              Add subject
            </button>
          </div>

          {/* Mind map links */}
          {entry.subjects.length > 0 && (
            <div className="mt-4 flex gap-2">
              {entry.subjects.map(({ subject }) => (
                <Link
                  key={subject.id}
                  href={`/subject/${subject.id}/map`}
                  className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                >
                  <Map className="h-3 w-3" />
                  View in {subject.name} mind map
                </Link>
              ))}
            </div>
          )}
        </div>

        <Separator className="my-6" />

        {/* Metadata */}
        <div className="text-sm text-muted-foreground space-y-2">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Created {new Date(entry.createdAt).toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            {formatRelativeTime(new Date(entry.createdAt))}
          </div>
        </div>
      </main>

      {/* Delete dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Entry</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this entry? This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add subject dialog */}
      <Dialog open={isAddSubjectOpen} onOpenChange={setIsAddSubjectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add to Subject</DialogTitle>
            <DialogDescription>
              Choose a subject for this entry.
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
                No more subjects available.{" "}
                <Link href="/" className="text-primary hover:underline">
                  Create a new subject
                </Link>{" "}
                first.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
