import type { AccretionGrain, BlackHolePreset, SimParticle } from './types';

/** Speed of light in simulation canvas units per tick */
export const C_SPEED = 4.2;

/** Convert solar masses (5..50) to Schwarzschild radius in pixels for canvas rendering */
export function massToRadiusPx(solarMasses: number): number {
  return 18 + (solarMasses - 5) * 0.75;
}

/** Real-world Schwarzschild radius: Rs ≈ 2.95 km * (M / M_sun) */
export function massToRadiusKm(solarMasses: number): number {
  return Math.round(2.95 * solarMasses * 10) / 10;
}

/** Gravitational time dilation factor sqrt(1 - Rs / r) */
export function computeTimeDilation(r: number, rs: number): number {
  if (r <= rs) return 0;
  return Math.sqrt(Math.max(0, 1 - rs / r));
}

/** Escape velocity as a fraction of c: v_esc / c = sqrt(Rs / r) */
export function computeEscapeFractionC(r: number, rs: number): number {
  if (r <= rs) return 1;
  return Math.min(1, Math.sqrt(rs / r));
}

/** Gravitational redshift z = 1 / sqrt(1 - Rs / r) - 1 */
export function computeRedshift(r: number, rs: number): number {
  if (r <= rs * 1.001) return Infinity;
  return 1 / Math.sqrt(1 - rs / r) - 1;
}

/**
 * Compute 2D Schwarzschild-inspired acceleration.
 * - For photons: exact Schwarzschild null-geodesic centripetal term a = -1.5 * Rs * |r x v|^2 / r^5 * r,
 *   which yields an exact unstable circular photon orbit at r = 1.5 * Rs.
 * - For matter: Newtonian GM/r^2 with Paczynski-Wiita / GR-inspired 1/(r - Rs) or L^2/r^4 correction
 *   so orbits inside ISCO (3 * Rs) become unstable and plunge.
 */
function computeAcceleration(
  x: number,
  y: number,
  vx: number,
  vy: number,
  rs: number,
  kind: SimParticle['kind'],
): { ax: number; ay: number } {
  const r2 = x * x + y * y;
  const r = Math.sqrt(r2);
  if (r < 1e-4) return { ax: 0, ay: 0 };

  if (kind === 'photon') {
    const cross = x * vy - y * vx;
    const factor = (-1.5 * rs * cross * cross) / (r2 * r2 * r);
    return { ax: factor * x, ay: factor * y };
  }

  // Matter: GM = 0.5 * rs * c^2 in geometric units
  const gm = 0.5 * rs * C_SPEED * C_SPEED;
  const cross = x * vy - y * vx;
  const grCorrection = 1 + (3 * cross * cross) / (C_SPEED * C_SPEED * r2);
  const mag = (-gm * grCorrection) / (r2 * r);
  return { ax: mag * x, ay: mag * y };
}

/** Advance a single particle using 4th-order Runge-Kutta (RK4) for crisp orbital accuracy */
export function stepParticle(
  p: SimParticle,
  rs: number,
  dt: number,
  boundsRadius: number,
): SimParticle {
  if (p.status !== 'active') return p;

  const substeps = 2;
  const h = dt / substeps;
  let { x, y, vx, vy } = p;

  for (let s = 0; s < substeps; s++) {
    const k1 = computeAcceleration(x, y, vx, vy, rs, p.kind);
    const k2 = computeAcceleration(
      x + 0.5 * h * vx,
      y + 0.5 * h * vy,
      vx + 0.5 * h * k1.ax,
      vy + 0.5 * h * k1.ay,
      rs,
      p.kind,
    );
    const k3 = computeAcceleration(
      x + 0.5 * h * (vx + 0.5 * h * k1.ax),
      y + 0.5 * h * (vy + 0.5 * h * k1.ay),
      vx + 0.5 * h * k2.ax,
      vy + 0.5 * h * k2.ay,
      rs,
      p.kind,
    );
    const k4 = computeAcceleration(
      x + h * (vx + 0.5 * h * k2.ax),
      y + h * (vy + 0.5 * h * k2.ay),
      vx + h * k3.ax,
      vy + h * k3.ay,
      rs,
      p.kind,
    );

    x += (h / 6) * (vx + 2 * (vx + 0.5 * h * k1.ax) + 2 * (vx + 0.5 * h * k2.ax) + (vx + h * k3.ax));
    y += (h / 6) * (vy + 2 * (vy + 0.5 * h * k1.ay) + 2 * (vy + 0.5 * h * k2.ay) + (vy + h * k3.ay));
    vx += (h / 6) * (k1.ax + 2 * k2.ax + 2 * k3.ax + k4.ax);
    vy += (h / 6) * (k1.ay + 2 * k2.ay + 2 * k3.ay + k4.ay);

    // Keep photon speed strictly equal to c
    if (p.kind === 'photon') {
      const speed = Math.hypot(vx, vy);
      if (speed > 0) {
        vx = (vx / speed) * C_SPEED;
        vy = (vy / speed) * C_SPEED;
      }
    }

    const r = Math.hypot(x, y);
    if (r <= rs * 1.02) {
      return {
        ...p,
        x,
        y,
        vx,
        vy,
        status: 'captured',
        stretch: 3.2,
        trail: [...p.trail.slice(-140), { x, y }],
      };
    }
    if (r > boundsRadius) {
      return {
        ...p,
        x,
        y,
        vx,
        vy,
        status: 'escaped',
        trail: [...p.trail.slice(-140), { x, y }],
      };
    }
  }

  const r = Math.hypot(x, y);
  const stretch = p.kind === 'matter' ? Math.min(3.2, 1 + (rs * 2.2) / Math.max(rs, r)) : 1;

  const last = p.trail[p.trail.length - 1];
  const distFromLast = last ? Math.hypot(x - last.x, y - last.y) : Infinity;
  const nextTrail = distFromLast > 3 ? [...p.trail.slice(-140), { x, y }] : p.trail;

  return {
    ...p,
    x,
    y,
    vx,
    vy,
    stretch,
    trail: nextTrail,
  };
}

export function createAccretionDisk(count = 750): AccretionGrain[] {
  const grains: AccretionGrain[] = [];
  for (let i = 0; i < count; i++) {
    const t = Math.random();
    // Concentrate dust near the ISCO (3 Rs) and inner accretion edge (~1.55 Rs..5.6 Rs)
    const radiusFactor = 1.55 + Math.pow(t, 1.45) * 4.2;
    grains.push({
      angle: Math.random() * Math.PI * 2,
      radius: radiusFactor,
      // Keplerian angular velocity: omega ~ r^(-3/2)
      speed: 0.042 / Math.pow(radiusFactor, 1.5),
      size: 0.55 + Math.random() * 1.35,
      alpha: 0.25 + (1 - t) * 0.65,
    });
  }
  return grains;
}

let nextId = 1;
export function allocParticleId(): number {
  return nextId++;
}

export function generatePresetParticles(preset: BlackHolePreset, rs: number): SimParticle[] {
  if (preset === 'lensing-wave') {
    const rays: SimParticle[] = [];
    const offsets = [-3.8, -2.9, -2.2, -1.65, -1.15, 0, 1.15, 1.65, 2.2, 2.9, 3.8];
    for (const mult of offsets) {
      rays.push({
        id: allocParticleId(),
        kind: 'photon',
        x: -280,
        y: mult * rs,
        vx: C_SPEED,
        vy: 0,
        trail: [{ x: -280, y: mult * rs }],
        status: 'active',
        stretch: 1,
        color: Math.abs(mult) <= 1.7 ? '#38bdf8' : '#a78bfa',
      });
    }
    return rays;
  }

  if (preset === 'orbit-vs-plunge') {
    // 1) Stable circular-ish orbit outside ISCO (r = 4.2 * Rs)
    const rStable = 4.2 * rs;
    const vStable = Math.sqrt((0.5 * rs * C_SPEED * C_SPEED) / rStable);
    // 2) Unstable orbit just inside ISCO (r = 2.4 * Rs)
    const rUnstable = 2.4 * rs;
    const vUnstable = Math.sqrt((0.5 * rs * C_SPEED * C_SPEED) / rUnstable) * 0.92;

    return [
      {
        id: allocParticleId(),
        kind: 'matter',
        x: 0,
        y: -rStable,
        vx: vStable,
        vy: 0,
        trail: [{ x: 0, y: -rStable }],
        status: 'active',
        stretch: 1,
        color: '#34d399',
      },
      {
        id: allocParticleId(),
        kind: 'matter',
        x: 0,
        y: rUnstable,
        vx: -vUnstable,
        vy: 0,
        trail: [{ x: 0, y: rUnstable }],
        status: 'active',
        stretch: 1,
        color: '#fb7185',
      },
    ];
  }

  if (preset === 'grazing-flyby') {
    return [
      {
        id: allocParticleId(),
        kind: 'photon',
        x: -260,
        y: -2.62 * rs,
        vx: C_SPEED,
        vy: 0,
        trail: [{ x: -260, y: -2.62 * rs }],
        status: 'active',
        stretch: 1,
        color: '#38bdf8',
      },
      {
        id: allocParticleId(),
        kind: 'matter',
        x: -260,
        y: 3.1 * rs,
        vx: C_SPEED * 0.62,
        vy: -0.18,
        trail: [{ x: -260, y: 3.1 * rs }],
        status: 'active',
        stretch: 1,
        color: '#fbbf24',
      },
    ];
  }

  // tidal-capture
  return [
    {
      id: allocParticleId(),
      kind: 'matter',
      x: -220,
      y: -2.1 * rs,
      vx: C_SPEED * 0.44,
      vy: 0.35,
      trail: [{ x: -220, y: -2.1 * rs }],
      status: 'active',
      stretch: 1,
      color: '#f472b6',
    },
  ];
}
