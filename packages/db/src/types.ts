export type LocalizedText = { es: string; en: string };

export type PointInTime = { year: number; month?: number };

// A null end means the period is still running.
export type Period = { start: PointInTime; end: PointInTime | null };

export const stackLayers = [
  'interface',
  'api',
  'background',
  'data',
  'security',
  'platform',
  'quality',
] as const;

export type StackLayer = (typeof stackLayers)[number];

export type StackItem = { name: LocalizedText; layer: StackLayer };
