import { QuickCapture } from "@/components/QuickCapture";
import { EntryList } from "@/components/EntryList";
import { SubjectList } from "@/components/SubjectList";
import { SearchBar } from "@/components/SearchBar";
import { DropZone } from "@/components/DropZone";
import { DataManagement } from "@/components/DataManagement";
import { Separator } from "@/components/ui/separator";

export default function HomePage() {
  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border flex flex-col">
        <div className="p-4 border-b border-border">
          <h1 className="text-xl font-bold tracking-tight">WebCore</h1>
        </div>
        <SubjectList />
        <div className="mt-auto p-4 border-t border-border">
          <DataManagement />
        </div>
      </aside>

      {/* Main Content */}
      <DropZone className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <header className="p-4 border-b border-border flex items-center gap-4">
            <SearchBar className="flex-1 max-w-md" />
          </header>

          {/* Content Area */}
          <div className="flex-1 overflow-auto p-6">
            {/* Quick Capture */}
            <QuickCapture className="mb-6 max-w-2xl" />

            <Separator className="my-6" />

            {/* Entry Feed */}
            <div className="max-w-2xl">
              <EntryList />
            </div>
          </div>
        </main>
      </DropZone>
    </div>
  );
}
