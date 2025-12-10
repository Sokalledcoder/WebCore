import { create } from "zustand";

export interface Tag {
  id: string;
  name: string;
  color: string;
  createdAt: Date;
}

export interface Entry {
  id: string;
  type: "link" | "text" | "image";
  content: string;
  title: string | null;
  note: string | null;
  metadata: string | null;
  positionX: number | null;
  positionY: number | null;
  createdAt: Date;
  updatedAt: Date;
  subjects: { subject: Subject }[];
  tags?: { tag: Tag }[];
}

export interface Subject {
  id: string;
  name: string;
  description: string | null;
  color: string;
  parentId: string | null;
  createdAt: Date;
  updatedAt: Date;
  _count?: { entries: number };
  children?: Subject[];
  parent?: Subject | null;
}

export interface EntryConnection {
  id: string;
  sourceId: string;
  targetId: string;
  label: string | null;
  subjectId: string | null;
}

interface AppState {
  // Entries
  entries: Entry[];
  isLoadingEntries: boolean;
  setEntries: (entries: Entry[]) => void;
  addEntry: (entry: Entry) => void;
  updateEntry: (entry: Entry) => void;
  removeEntry: (id: string) => void;
  setLoadingEntries: (loading: boolean) => void;
  fetchEntries: (subjectId?: string | null, query?: string | null) => Promise<void>;

  // Subjects
  subjects: Subject[];
  isLoadingSubjects: boolean;
  setSubjects: (subjects: Subject[]) => void;
  addSubject: (subject: Subject) => void;
  updateSubject: (id: string, updates: Partial<Subject>) => void;
  removeSubject: (id: string) => void;
  setLoadingSubjects: (loading: boolean) => void;
  fetchSubjects: () => Promise<void>;

  // Tags
  tags: Tag[];
  isLoadingTags: boolean;
  setTags: (tags: Tag[]) => void;
  addTag: (tag: Tag) => void;
  removeTag: (id: string) => void;
  fetchTags: () => Promise<void>;

  // Active filters
  activeSubjectId: string | null;
  setActiveSubjectId: (id: string | null) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;

  // UI state
  isQuickCaptureOpen: boolean;
  setQuickCaptureOpen: (open: boolean) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  // Entries
  entries: [],
  isLoadingEntries: false,
  setEntries: (entries) => set({ entries }),
  addEntry: (entry) => set((state) => ({ entries: [entry, ...state.entries] })),
  updateEntry: (entry) =>
    set((state) => ({
      entries: state.entries.map((e) =>
        e.id === entry.id ? entry : e
      ),
    })),
  removeEntry: (id) =>
    set((state) => ({
      entries: state.entries.filter((e) => e.id !== id),
    })),
  setLoadingEntries: (loading) => set({ isLoadingEntries: loading }),
  fetchEntries: async (subjectId, query) => {
    set({ isLoadingEntries: true });
    try {
      const params = new URLSearchParams();
      if (subjectId) params.set("subjectId", subjectId);
      if (query) params.set("q", query);
      
      const response = await fetch(`/api/entries?${params}`);
      if (response.ok) {
        const entries = await response.json();
        set({ entries });
      }
    } catch (error) {
      console.error("Failed to fetch entries:", error);
    } finally {
      set({ isLoadingEntries: false });
    }
  },

  // Subjects
  subjects: [],
  isLoadingSubjects: false,
  setSubjects: (subjects) => set({ subjects }),
  addSubject: (subject) =>
    set((state) => ({ subjects: [...state.subjects, subject] })),
  updateSubject: (id, updates) =>
    set((state) => ({
      subjects: state.subjects.map((s) =>
        s.id === id ? { ...s, ...updates } : s
      ),
    })),
  removeSubject: (id) =>
    set((state) => ({
      subjects: state.subjects.filter((s) => s.id !== id),
    })),
  setLoadingSubjects: (loading) => set({ isLoadingSubjects: loading }),
  fetchSubjects: async () => {
    set({ isLoadingSubjects: true });
    try {
      const response = await fetch("/api/subjects");
      if (response.ok) {
        const subjects = await response.json();
        set({ subjects });
      }
    } catch (error) {
      console.error("Failed to fetch subjects:", error);
    } finally {
      set({ isLoadingSubjects: false });
    }
  },

  // Tags
  tags: [],
  isLoadingTags: false,
  setTags: (tags) => set({ tags }),
  addTag: (tag) => set((state) => ({ tags: [...state.tags, tag] })),
  removeTag: (id) =>
    set((state) => ({
      tags: state.tags.filter((t) => t.id !== id),
    })),
  fetchTags: async () => {
    set({ isLoadingTags: true });
    try {
      const response = await fetch("/api/tags");
      if (response.ok) {
        const tags = await response.json();
        set({ tags });
      }
    } catch (error) {
      console.error("Failed to fetch tags:", error);
    } finally {
      set({ isLoadingTags: false });
    }
  },

  // Active filters
  activeSubjectId: null,
  setActiveSubjectId: (id) => set({ activeSubjectId: id }),
  searchQuery: "",
  setSearchQuery: (query) => set({ searchQuery: query }),

  // UI state
  isQuickCaptureOpen: false,
  setQuickCaptureOpen: (open) => set({ isQuickCaptureOpen: open }),
}));
