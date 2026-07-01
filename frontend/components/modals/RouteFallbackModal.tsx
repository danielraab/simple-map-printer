"use client";

import ConfirmDialog from "./ConfirmDialog";
import { useUIStore } from "@/lib/store/uiStore";

export default function RouteFallbackModal() {
  const open = useUIStore((s) => s.showRouteFallbackModal);
  const resolve = useUIStore((s) => s.resolveRouteFallbackModal);

  return (
    <ConfirmDialog
      open={open}
      title="Route could not be created"
      message="OpenRouteService could not find a route using all points. Try generating the route between each pair of points separately instead? This may take several additional requests to OpenRouteService, and any pair that still can't be routed will be shown as a straight line."
      confirmLabel="Try separately"
      variant="neutral"
      onConfirm={() => resolve(true)}
      onCancel={() => resolve(false)}
    />
  );
}
