"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus, Folder, Inbox, Loader2, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAppStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

const PRESET_COLORS = [
  "#ef4444", // red
  "#f97316", // orange
  "#eab308", // yellow
  "#22c55e", // green
  "#06b6d4", // cyan
  "#3b82f6", // blue
  "#8b5cf6", // violet
  "#ec4899", // pink
];

export function SubjectList() {
  const pathname = usePathname();
  const subjects = useAppStore((state) => state.subjects);
  const isLoading = useAppStore((state) => state.isLoadingSubjects);
  const setSubjects = useAppStore((state) => state.setSubjects);
  const addSubject = useAppStore((state) => state.addSubject);
  const setLoading = useAppStore((state) => state.setLoadingSubjects);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState("");
  const [newSubjectColor, setNewSubjectColor] = useState(PRESET_COLORS[0]);
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    const fetchSubjects = async () => {
      setLoading(true);
      try {
        const response = await fetch("/api/subjects");
        if (response.ok) {
          const data = await response.json();
          setSubjects(data);
        }
      } catch (error) {
        console.error("Failed to fetch subjects:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSubjects();
  }, [setSubjects, setLoading]);

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubjectName.trim() || isCreating) return;

    setIsCreating(true);
    try {
      const response = await fetch("/api/subjects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newSubjectName.trim(),
          color: newSubjectColor,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create subject");
      }

      const subject = await response.json();
      addSubject(subject);
      setNewSubjectName("");
      setIsDialogOpen(false);
      toast({ title: "Created", description: `Subject "${subject.name}" created` });
    } catch (error) {
      console.error("Failed to create subject:", error);
      toast({
        title: "Error",
        description: "Failed to create subject",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
          Subjects
        </h2>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          <Link href="/">
            <Button
              variant="ghost"
              className={cn(
                "w-full justify-start gap-2",
                pathname === "/" && "bg-accent"
              )}
            >
              <Inbox className="h-4 w-4" />
              All Entries
            </Button>
          </Link>

          {isLoading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            </div>
          ) : (
            subjects.map((subject) => (
              <Link key={subject.id} href={`/subject/${subject.id}`}>
                <Button
                  variant="ghost"
                  className={cn(
                    "w-full justify-start gap-2",
                    pathname === `/subject/${subject.id}` && "bg-accent"
                  )}
                >
                  <Folder className="h-4 w-4" style={{ color: subject.color }} />
                  <span className="truncate">{subject.name}</span>
                  {subject._count && (
                    <span className="ml-auto text-xs text-muted-foreground">
                      {subject._count.entries}
                    </span>
                  )}
                </Button>
              </Link>
            ))
          )}
        </div>
      </ScrollArea>

      <div className="p-2 border-t border-border">
        <Button
          variant="outline"
          className="w-full justify-start gap-2"
          onClick={() => setIsDialogOpen(true)}
        >
          <Plus className="h-4 w-4" />
          New Subject
        </Button>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Subject</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateSubject}>
            <div className="space-y-4 py-4">
              <div>
                <Input
                  placeholder="Subject name..."
                  value={newSubjectName}
                  onChange={(e) => setNewSubjectName(e.target.value)}
                  autoFocus
                />
              </div>
              <div>
                <label className="text-sm text-muted-foreground mb-2 block">
                  Color
                </label>
                <div className="flex gap-2 flex-wrap">
                  {PRESET_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setNewSubjectColor(color)}
                      className={cn(
                        "w-8 h-8 rounded-full transition-transform",
                        newSubjectColor === color && "ring-2 ring-offset-2 ring-offset-background ring-white scale-110"
                      )}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                disabled={isCreating}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={!newSubjectName.trim() || isCreating}>
                {isCreating ? "Creating..." : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
