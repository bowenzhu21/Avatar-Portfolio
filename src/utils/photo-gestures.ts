export type PhotoGestureAxis = "x" | "y" | null;
export type PhotoSwipeIntent = "previous" | "next" | "dismiss" | null;

export function resolvePhotoGestureAxis(dx: number, dy: number, axis: PhotoGestureAxis): PhotoGestureAxis {
  if (axis || Math.max(Math.abs(dx), Math.abs(dy)) <= 10) return axis;
  return Math.abs(dx) > Math.abs(dy) ? "x" : "y";
}

export function resolvePhotoSwipe(dx: number, dy: number, axis: PhotoGestureAxis): PhotoSwipeIntent {
  const resolvedAxis = resolvePhotoGestureAxis(dx, dy, axis);
  if (resolvedAxis === "y") return dy > 80 && dy > Math.abs(dx) ? "dismiss" : null;
  if (Math.abs(dx) <= Math.abs(dy)) return null;
  if (dx > 44) return "previous";
  if (dx < -44) return "next";
  return null;
}
