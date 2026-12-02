/** Icon bounds normalized to the phone display, independent of page scroll. */
export interface PhoneIconOrigin {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PhoneSurfaceBounds {
  left: number;
  top: number;
  width: number;
  height: number;
}

export function iconTransform(
  origin: PhoneIconOrigin,
  viewport: { width: number; height: number },
  surface: PhoneSurfaceBounds,
) {
  return {
    x: origin.x * viewport.width - surface.left - surface.width / 2,
    y: origin.y * viewport.height - surface.top - surface.height / 2,
    scaleX: origin.width * viewport.width / Math.max(surface.width, 1),
    scaleY: origin.height * viewport.height / Math.max(surface.height, 1),
  };
}
