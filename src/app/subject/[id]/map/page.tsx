"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Loader2, GripHorizontal, Link2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn, getEntryDisplayTitle, truncate } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import type { Entry, Subject, EntryConnection } from "@/lib/store";

const NODE_WIDTH = 256; // w-64 = 16rem = 256px
const NODE_HEIGHT = 80; // approximate height

export default function MindMapPage() {
  const params = useParams();
  const subjectId = params.id as string;

  const [subject, setSubject] = useState<Subject | null>(null);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [connections, setConnections] = useState<EntryConnection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [positions, setPositions] = useState<Map<string, { x: number; y: number }>>(new Map());
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  
  // Connection mode
  const [connectMode, setConnectMode] = useState(false);
  const [connectSource, setConnectSource] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);

  // Fetch subject, entries, and connections
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [subjectRes, entriesRes, connectionsRes] = await Promise.all([
          fetch(`/api/subjects/${subjectId}`),
          fetch(`/api/entries?subjectId=${subjectId}`),
          fetch(`/api/connections?subjectId=${subjectId}`),
        ]);

        if (subjectRes.ok) {
          setSubject(await subjectRes.json());
        }

        if (connectionsRes.ok) {
          setConnections(await connectionsRes.json());
        }

        if (entriesRes.ok) {
          const entriesData = await entriesRes.json();
          setEntries(entriesData);

          // Initialize positions (use saved positions or auto-layout)
          const newPositions = new Map<string, { x: number; y: number }>();
          entriesData.forEach((entry: Entry, index: number) => {
            if (entry.positionX !== null && entry.positionY !== null) {
              newPositions.set(entry.id, { x: entry.positionX, y: entry.positionY });
            } else {
              // Auto-layout in a grid
              const col = index % 4;
              const row = Math.floor(index / 4);
              newPositions.set(entry.id, {
                x: 100 + col * 280,
                y: 100 + row * 150,
              });
            }
          });
          setPositions(newPositions);
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [subjectId]);

  // Save position to database
  const savePosition = useCallback(async (entryId: string, x: number, y: number) => {
    try {
      await fetch(`/api/entries/${entryId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ positionX: x, positionY: y }),
      });
    } catch (error) {
      console.error("Failed to save position:", error);
    }
  }, []);

  // Handle drag start
  const handleMouseDown = (e: React.MouseEvent, entryId: string) => {
    const pos = positions.get(entryId);
    if (!pos) return;

    setDragging(entryId);
    setDragOffset({
      x: e.clientX - pos.x,
      y: e.clientY - pos.y,
    });
  };

  // Handle drag move
  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!dragging) return;

      const newX = e.clientX - dragOffset.x;
      const newY = e.clientY - dragOffset.y;

      setPositions((prev) => {
        const next = new Map(prev);
        next.set(dragging, { x: newX, y: newY });
        return next;
      });
    },
    [dragging, dragOffset]
  );

  // Handle drag end
  const handleMouseUp = useCallback(() => {
    if (dragging) {
      const pos = positions.get(dragging);
      if (pos) {
        savePosition(dragging, pos.x, pos.y);
      }
      setDragging(null);
    }
  }, [dragging, positions, savePosition]);

  // Create connection
  const createConnection = useCallback(async (sourceId: string, targetId: string) => {
    try {
      const response = await fetch("/api/connections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sourceId, targetId, subjectId }),
      });

      if (response.ok) {
        const connection = await response.json();
        setConnections((prev) => [...prev, connection]);
        toast({ title: "Connected", description: "Nodes linked" });
      }
    } catch (error) {
      console.error("Failed to create connection:", error);
    }
  }, [subjectId]);

  // Delete connection
  const deleteConnection = useCallback(async (connectionId: string) => {
    try {
      await fetch("/api/connections", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: connectionId }),
      });

      setConnections((prev) => prev.filter((c) => c.id !== connectionId));
      toast({ title: "Disconnected", description: "Link removed" });
    } catch (error) {
      console.error("Failed to delete connection:", error);
    }
  }, []);

  // Handle node click in connect mode
  const handleNodeClick = useCallback((entryId: string) => {
    if (!connectMode) return;

    if (!connectSource) {
      setConnectSource(entryId);
    } else if (connectSource !== entryId) {
      createConnection(connectSource, entryId);
      setConnectSource(null);
      setConnectMode(false);
    }
  }, [connectMode, connectSource, createConnection]);

  // Track mouse for drawing connection line
  const handleCanvasMouseMove = useCallback((e: React.MouseEvent) => {
    if (dragging) {
      const newX = e.clientX - dragOffset.x;
      const newY = e.clientY - dragOffset.y;
      setPositions((prev) => {
        const next = new Map(prev);
        next.set(dragging, { x: newX, y: newY });
        return next;
      });
    }
    
    if (connectSource && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }
  }, [dragging, dragOffset, connectSource]);

  // Get line coordinates for a connection
  const getLineCoords = (sourceId: string, targetId: string) => {
    const sourcePos = positions.get(sourceId);
    const targetPos = positions.get(targetId);
    if (!sourcePos || !targetPos) return null;

    return {
      x1: sourcePos.x + NODE_WIDTH / 2,
      y1: sourcePos.y + NODE_HEIGHT / 2,
      x2: targetPos.x + NODE_WIDTH / 2,
      y2: targetPos.y + NODE_HEIGHT / 2,
    };
  };

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <header className="p-4 border-b border-border flex items-center gap-4">
        <Link href={`/subject/${subjectId}`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            {subject && (
              <span
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: subject.color }}
              />
            )}
            {subject?.name} — Mind Map
          </h2>
          <p className="text-sm text-muted-foreground">
            {connectMode 
              ? "Click a node to start, then click another to connect" 
              : "Drag nodes to organize. Click Connect to link nodes."}
          </p>
        </div>
        <Button
          variant={connectMode ? "default" : "outline"}
          size="sm"
          onClick={() => {
            setConnectMode(!connectMode);
            setConnectSource(null);
          }}
        >
          <Link2 className="h-4 w-4 mr-2" />
          {connectMode ? "Cancel" : "Connect"}
        </Button>
      </header>

      {/* Canvas */}
      <div
        ref={canvasRef}
        className={cn(
          "flex-1 relative overflow-hidden",
          connectMode ? "cursor-crosshair" : "cursor-default"
        )}
        onMouseMove={handleCanvasMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => {
          handleMouseUp();
          if (connectMode) setConnectSource(null);
        }}
      >
        {/* Grid background */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `
              linear-gradient(to right, #333 1px, transparent 1px),
              linear-gradient(to bottom, #333 1px, transparent 1px)
            `,
            backgroundSize: "40px 40px",
          }}
        />

        {/* Connection lines SVG */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
          <defs>
            <marker
              id="arrowhead"
              markerWidth="10"
              markerHeight="7"
              refX="9"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 10 3.5, 0 7" fill="#666" />
            </marker>
          </defs>
          
          {/* Existing connections */}
          {connections.map((conn) => {
            const coords = getLineCoords(conn.sourceId, conn.targetId);
            if (!coords) return null;
            
            return (
              <g key={conn.id} className="pointer-events-auto">
                <line
                  x1={coords.x1}
                  y1={coords.y1}
                  x2={coords.x2}
                  y2={coords.y2}
                  stroke="#666"
                  strokeWidth="2"
                  markerEnd="url(#arrowhead)"
                  className="cursor-pointer hover:stroke-red-500 transition-colors"
                  onClick={() => deleteConnection(conn.id)}
                />
                {/* Invisible wider line for easier clicking */}
                <line
                  x1={coords.x1}
                  y1={coords.y1}
                  x2={coords.x2}
                  y2={coords.y2}
                  stroke="transparent"
                  strokeWidth="20"
                  className="cursor-pointer"
                  onClick={() => deleteConnection(conn.id)}
                />
              </g>
            );
          })}
          
          {/* Drawing connection line */}
          {connectSource && connectMode && (
            <line
              x1={(positions.get(connectSource)?.x ?? 0) + NODE_WIDTH / 2}
              y1={(positions.get(connectSource)?.y ?? 0) + NODE_HEIGHT / 2}
              x2={mousePos.x}
              y2={mousePos.y}
              stroke="#888"
              strokeWidth="2"
              strokeDasharray="5,5"
            />
          )}
        </svg>

        {/* Entry nodes */}
        {entries.map((entry) => {
          const pos = positions.get(entry.id);
          if (!pos) return null;

          const isSource = connectSource === entry.id;

          return (
            <Card
              key={entry.id}
              className={cn(
                "absolute w-64 p-3 select-none transition-all",
                connectMode ? "cursor-pointer" : "cursor-move",
                dragging === entry.id && "shadow-lg ring-2 ring-ring",
                isSource && "ring-2 ring-primary shadow-lg",
                connectMode && !isSource && "hover:ring-2 hover:ring-primary/50"
              )}
              style={{
                left: pos.x,
                top: pos.y,
                transform: "translate(0, 0)",
                zIndex: isSource ? 10 : 2,
              }}
              onMouseDown={(e) => !connectMode && handleMouseDown(e, entry.id)}
              onClick={() => handleNodeClick(entry.id)}
            >
              <div className="flex items-start gap-2">
                <GripHorizontal className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">
                    {getEntryDisplayTitle(entry)}
                  </p>
                  {entry.note && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {truncate(entry.note, 50)}
                    </p>
                  )}
                  <span
                    className={cn(
                      "inline-block text-xs px-1.5 py-0.5 rounded mt-2",
                      entry.type === "link" && "bg-blue-500/20 text-blue-400",
                      entry.type === "text" && "bg-green-500/20 text-green-400",
                      entry.type === "image" && "bg-purple-500/20 text-purple-400"
                    )}
                  >
                    {entry.type}
                  </span>
                </div>
              </div>
            </Card>
          );
        })}

        {/* Empty state */}
        {entries.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <p className="text-muted-foreground">No entries in this subject yet.</p>
              <Link href={`/subject/${subjectId}`}>
                <Button variant="link" className="mt-2">
                  Add some entries first
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
