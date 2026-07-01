"use client";

import { useState, useRef, useEffect } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useMapStore } from "@/lib/store/mapStore";
import { useUIStore } from "@/lib/store/uiStore";
import type { Point } from "@/lib/types";

// --- Nominatim result type ---
interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

// --- Search input ---
function SearchInput() {
  const addPoint = useMapStore((s) => s.addPoint);
  const showToast = useUIStore((s) => s.showToast);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<NominatimResult[]>([]);
  const [open, setOpen] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const COORD_RE = /^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/;

  useEffect(() => {
    function close(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  function handleChange(value: string) {
    setQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!value.trim()) { setResults([]); setOpen(false); return; }
    if (COORD_RE.test(value.trim())) { setResults([]); setOpen(false); return; }

    debounceRef.current = setTimeout(async () => {
      try {
        const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(value)}&format=json&limit=5`;
        const res = await fetch(url, { headers: { "Accept-Language": "en" } });
        const data = await res.json() as NominatimResult[];
        setResults(data);
        setOpen(data.length > 0);
      } catch {
        showToast("Search failed", "error");
      }
    }, 400);
  }

  function selectResult(r: NominatimResult) {
    addPoint({
      name: r.display_name.split(",")[0],
      coordinates: [parseFloat(r.lon), parseFloat(r.lat)],
    });
    setQuery("");
    setResults([]);
    setOpen(false);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key !== "Enter") return;
    const m = query.trim().match(COORD_RE);
    if (m) {
      addPoint({ name: `${m[1]}, ${m[2]}`, coordinates: [parseFloat(m[2]), parseFloat(m[1])] });
      setQuery("");
    }
  }

  return (
    <div ref={containerRef} className="relative mb-3">
      <input
        value={query}
        onChange={(e) => handleChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Search address or lat, lng"
        className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
      />
      {open && (
        <ul className="absolute left-0 right-0 top-full z-20 mt-1 max-h-48 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg text-xs">
          {results.map((r) => (
            <li key={r.place_id}>
              <button
                onClick={() => selectResult(r)}
                className="w-full px-3 py-2 text-left hover:bg-blue-50 truncate"
                title={r.display_name}
              >
                {r.display_name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// --- Sortable point row ---
function PointRow({ point }: { point: Point }) {
  const updatePoint = useMapStore((s) => s.updatePoint);
  const removePoint = useMapStore((s) => s.removePoint);
  const settings = useMapStore((s) => s.settings);
  const selectedPointId = useUIStore((s) => s.selectedPointId);
  const setSelectedPoint = useUIStore((s) => s.setSelectedPoint);
  const closeMobileSidebar = useUIStore((s) => s.closeMobileSidebar);

  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [nameValue, setNameValue] = useState(point.name);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: point.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  function commitName() {
    if (nameValue.trim()) updatePoint(point.id, { name: nameValue.trim() });
    else setNameValue(point.name);
    setEditing(false);
  }

  const isSelected = point.id === selectedPointId;

  return (
    <div ref={setNodeRef} style={style} className={`rounded mb-1 ${isSelected ? "ring-1 ring-blue-400" : ""}`}>
      <div className="flex items-center gap-1 py-1">
        {/* Drag handle */}
        <span
          {...attributes}
          {...listeners}
          className="cursor-grab text-gray-400 hover:text-gray-600 px-1 select-none text-base"
          title="Drag to reorder"
        >
          ⠿
        </span>

        {/* Name */}
        {editing ? (
          <input
            value={nameValue}
            onChange={(e) => setNameValue(e.target.value)}
            onBlur={commitName}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitName();
              if (e.key === "Escape") { setNameValue(point.name); setEditing(false); }
            }}
            className="flex-1 rounded border border-blue-400 px-1 py-0.5 text-xs focus:outline-none"
            autoFocus
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <button
            className="flex-1 truncate text-left text-xs text-gray-800 hover:text-blue-600"
            onClick={() => {
              setSelectedPoint(isSelected ? null : point.id);
              closeMobileSidebar();
            }}
            onDoubleClick={() => { setNameValue(point.name); setEditing(true); }}
            title={point.name}
          >
            {point.name}
          </button>
        )}

        {/* Expand overrides */}
        <button
          onClick={() => setExpanded((v) => !v)}
          className="text-gray-400 hover:text-gray-600 text-xs px-1"
          title="Per-point settings"
        >
          {expanded ? "▲" : "▼"}
        </button>

        {/* Remove */}
        <button
          onClick={() => removePoint(point.id)}
          className="text-gray-400 hover:text-red-500 text-xs px-1"
          title="Remove point"
        >
          ✕
        </button>
      </div>

      {/* Per-point overrides */}
      {expanded && (
        <div className="pl-6 pb-2 flex flex-col gap-1.5 text-xs text-gray-600">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={point.visible !== false}
              onChange={(e) => updatePoint(point.id, { visible: e.target.checked ? undefined : false })}
            />
            Visible
          </label>
          <label className="flex items-center gap-2">
            Color
            <input
              type="color"
              value={point.color ?? settings.pointColor}
              onChange={(e) => updatePoint(point.id, { color: e.target.value })}
              className="h-5 w-8 cursor-pointer rounded border-none"
            />
            {point.color && (
              <button onClick={() => updatePoint(point.id, { color: undefined })} className="text-gray-400 hover:text-gray-600">reset</button>
            )}
          </label>
          <label className="flex items-center gap-2">
            Size
            <input
              type="range"
              min={4}
              max={40}
              value={point.size ?? settings.pointSize}
              onChange={(e) => updatePoint(point.id, { size: parseInt(e.target.value) })}
              className="flex-1"
            />
            <span className="w-6 text-right">{point.size ?? settings.pointSize}</span>
            {point.size !== undefined && (
              <button onClick={() => updatePoint(point.id, { size: undefined })} className="text-gray-400 hover:text-gray-600">reset</button>
            )}
          </label>
        </div>
      )}
    </div>
  );
}

// --- Points section ---
export default function PointsSection() {
  const points = useMapStore((s) => s.points);
  const reorderPoints = useMapStore((s) => s.reorderPoints);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      reorderPoints(String(active.id), String(over.id));
    }
  }

  return (
    <div>
      <SearchInput />
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={points.map((p) => p.id)}
          strategy={verticalListSortingStrategy}
        >
          {points.map((p) => (
            <PointRow key={p.id} point={p} />
          ))}
        </SortableContext>
      </DndContext>
      {points.length === 0 && (
        <p className="text-xs text-gray-400 py-2">
          Click the map (unlock first) or search above to add points.
        </p>
      )}
    </div>
  );
}
