import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Map } from "lucide-react";
import { db } from "@/lib/db";
import { QuickCapture } from "@/components/QuickCapture";
import { EntryList } from "@/components/EntryList";
import { SubjectList } from "@/components/SubjectList";
import { SearchBar } from "@/components/SearchBar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface SubjectPageProps {
  params: { id: string };
}

async function getSubject(id: string) {
  const subject = await db.subject.findUnique({
    where: { id },
    include: {
      _count: {
        select: { entries: true },
      },
    },
  });
  return subject;
}

export default async function SubjectPage({ params }: SubjectPageProps) {
  const subject = await getSubject(params.id);

  if (!subject) {
    notFound();
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border flex flex-col">
        <div className="p-4 border-b border-border">
          <h1 className="text-xl font-bold tracking-tight">WebCore</h1>
        </div>
        <SubjectList />
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="p-4 border-b border-border">
          <div className="flex items-center gap-4 mb-3">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div className="flex-1">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: subject.color }}
                />
                {subject.name}
              </h2>
              {subject.description && (
                <p className="text-sm text-muted-foreground">
                  {subject.description}
                </p>
              )}
            </div>
            <Link href={`/subject/${subject.id}/map`}>
              <Button variant="outline" size="sm">
                <Map className="h-4 w-4 mr-2" />
                Mind Map
              </Button>
            </Link>
          </div>
          <SearchBar className="max-w-md" />
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-6">
          {/* Quick Capture for this subject */}
          <QuickCapture className="mb-6 max-w-2xl" subjectId={subject.id} />

          <Separator className="my-6" />

          {/* Entries in this subject */}
          <div className="max-w-2xl">
            <EntryList subjectId={subject.id} />
          </div>
        </div>
      </main>
    </div>
  );
}
