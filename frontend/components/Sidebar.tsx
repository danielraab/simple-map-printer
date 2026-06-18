"use client";

import Section from "@/components/sidebar/Section";
import MapSection from "@/components/sidebar/MapSection";
import PointsSection from "@/components/sidebar/PointsSection";
import DisplaySection from "@/components/sidebar/DisplaySection";
import ExportSection from "@/components/sidebar/ExportSection";

export default function Sidebar() {
  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <div className="border-b border-gray-200 px-4 py-3">
        <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
          Map Printer
        </span>
      </div>

      <Section id="map" title="Map">
        <MapSection />
      </Section>

      <Section id="points" title="Points">
        <PointsSection />
      </Section>

      <Section id="display" title="Display">
        <DisplaySection />
      </Section>

      <Section id="export" title="Export">
        <ExportSection />
      </Section>
    </div>
  );
}
