"use client";

import { useRef, useState } from "react";
import { Download, Upload, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";

export function DataManagement() {
  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [importStats, setImportStats] = useState<{
    subjects: number;
    tags: number;
    entries: number;
    connections: number;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const response = await fetch("/api/export");
      if (!response.ok) throw new Error("Export failed");

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `webcore-export-${new Date().toISOString().split("T")[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({ title: "Exported", description: "Data downloaded successfully" });
    } catch (error) {
      toast({ title: "Error", description: "Export failed", variant: "destructive" });
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    setShowImportDialog(true);

    try {
      const text = await file.text();
      const data = JSON.parse(text);

      const response = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error("Import failed");

      const result = await response.json();
      setImportStats(result.stats);
      
      toast({ title: "Imported", description: "Data imported successfully" });
      
      // Reload the page to refresh data
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (error) {
      toast({ title: "Error", description: "Import failed - invalid file format", variant: "destructive" });
      setShowImportDialog(false);
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <>
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">
          Data
        </p>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start"
          onClick={handleExport}
          disabled={isExporting}
        >
          {isExporting ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Download className="h-4 w-4 mr-2" />
          )}
          Export Data
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start"
          onClick={handleImportClick}
          disabled={isImporting}
        >
          {isImporting ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Upload className="h-4 w-4 mr-2" />
          )}
          Import Data
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>

      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {isImporting ? "Importing..." : "Import Complete"}
            </DialogTitle>
            <DialogDescription>
              {isImporting
                ? "Please wait while your data is being imported."
                : "Your data has been imported successfully."}
            </DialogDescription>
          </DialogHeader>
          {importStats && !isImporting && (
            <div className="py-4 space-y-2">
              <p className="text-sm">
                <span className="font-medium">{importStats.subjects}</span> subjects
              </p>
              <p className="text-sm">
                <span className="font-medium">{importStats.tags}</span> tags
              </p>
              <p className="text-sm">
                <span className="font-medium">{importStats.entries}</span> entries
              </p>
              <p className="text-sm">
                <span className="font-medium">{importStats.connections}</span> connections
              </p>
              <p className="text-xs text-muted-foreground mt-4">
                Page will reload in 2 seconds...
              </p>
            </div>
          )}
          {isImporting && (
            <div className="py-8 flex justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          )}
          <DialogFooter>
            {!isImporting && (
              <Button onClick={() => window.location.reload()}>
                Reload Now
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
