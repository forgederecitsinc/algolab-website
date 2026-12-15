export type ParticleKind = 'photon' | 'matter';

export type BlackHolePreset =
  | 'lensing-wave'
  | 'orbit-vs-plunge'
  | 'grazing-flyby'
  | 'tidal-capture';

export interface SimParticle {
  id: number;
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  trail: { x: number; y: number }[];
  status: 'active' | 'captured' | 'escaped';
  /** Elongation factor near the horizon to illustrate spaghettification */
  stretch: number;
  color: string;
}

export interface AccretionGrain {
  angle: number;
  radius: number;
  speed: number;
  size: number;
  alpha: number;
}

export interface TelemetrySnapshot {
  schwarzschildRadiusPx: number;
  schwarzschildRadiusKm: number;
  photonSpherePx: number;
  iscoPx: number;
  trackedTimeDilation: number | null;
  trackedEscapeFractionC: number | null;
  activeCount: number;
  capturedCount: number;
  escapedCount: number;
}
