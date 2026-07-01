"use client";

import { useUIStore } from "@/lib/store/uiStore";

export default function MobileMenuButton() {
  const mobileSidebarOpen = useUIStore((s) => s.mobileSidebarOpen);
  const toggle = useUIStore((s) => s.toggleMobileSidebar);

  return (
    <button
      onClick={toggle}
      title={mobileSidebarOpen ? "Close menu" : "Open menu"}
      aria-label={mobileSidebarOpen ? "Close menu" : "Open menu"}
      className="md:hidden flex items-center justify-center rounded-full bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-md transition-colors hover:bg-gray-100"
    >
      {mobileSidebarOpen ? "✕" : "☰"}
    </button>
  );
}
