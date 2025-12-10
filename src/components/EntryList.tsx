"use client";

import { useEffect, useMemo } from "react";
import { Loader2, Inbox } from "lucide-react";
import { EntryCard } from "@/components/EntryCard";
import { useAppStore } from "@/lib/store";

interface EntryListProps {
  subjectId?: string;
}

export function EntryList({ subjectId }: EntryListProps) {
  const entries = useAppStore((state) => state.entries);
  const isLoading = useAppStore((state) => state.isLoadingEntries);
  const setEntries = useAppStore((state) => state.setEntries);
  const setLoading = useAppStore((state) => state.setLoadingEntries);
  const searchQuery = useAppStore((state) => state.searchQuery);

  useEffect(() => {
    const fetchEntries = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (subjectId) params.set("subjectId", subjectId);
        if (searchQuery) params.set("q", searchQuery);

        const response = await fetch(`/api/entries?${params}`);
        if (response.ok) {
          const data = await response.json();
          setEntries(data);
        }
      } catch (error) {
        console.error("Failed to fetch entries:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEntries();
  }, [subjectId, searchQuery, setEntries, setLoading]);

  // Group entries by date
  const groupedEntries = useMemo(() => {
    const groups: { [key: string]: typeof entries } = {};

    entries.forEach((entry) => {
      const date = new Date(entry.createdAt);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      let key: string;
      if (date.toDateString() === today.toDateString()) {
        key = "Today";
      } else if (date.toDateString() === yesterday.toDateString()) {
        key = "Yesterday";
      } else {
        key = date.toLocaleDateString("en-US", {
          weekday: "long",
          month: "short",
          day: "numeric",
        });
      }

      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(entry);
    });

    return groups;
  }, [entries]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Inbox className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium">No entries yet</h3>
        <p className="text-sm text-muted-foreground mt-1">
          {searchQuery
            ? "No entries match your search"
            : "Start capturing links, notes, and images"}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {Object.entries(groupedEntries).map(([date, dateEntries]) => (
        <div key={date}>
          <h3 className="text-sm font-medium text-muted-foreground mb-3 px-1">
            {date}
          </h3>
          <div className="space-y-2">
            {dateEntries.map((entry) => (
              <EntryCard key={entry.id} entry={entry} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
