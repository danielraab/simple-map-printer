"use client";

import { useUIStore } from "@/lib/store/uiStore";

interface Props {
  id: string;
  title: string;
  children: React.ReactNode;
}

export default function Section({ id, title, children }: Props) {
  const open = useUIStore((s) => s.openSections[id] ?? true);
  const toggle = useUIStore((s) => s.toggleSection);

  return (
    <div className="border-b border-gray-200">
      <button
        onClick={() => toggle(id)}
        className="flex w-full items-center justify-between px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
      >
        <span>{title}</span>
        <span className="text-gray-400 text-xs">{open ? "▲" : "▼"}</span>
      </button>
      {open && <div className="px-4 pb-4 pt-1">{children}</div>}
    </div>
  );
}
