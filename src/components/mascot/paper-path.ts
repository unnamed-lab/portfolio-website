import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  MathUtils,
  Matrix4,
  Vector3,
  type PerspectiveCamera,
} from 'three';

export interface Lens {
  viewportWidth?: number;
  distance: number;
  x: number;
  y: number;
  zoom: number;
  pitch: number;
  /** Perspective FOV in degrees. */
  fov?: number;
  /** Camera-distance multiplier; larger values shrink the world in frame. */
  depth?: number;
}

export interface TrackFrame {
  point: Vector3;
  tangent: Vector3;
  lateral: Vector3;
  up: Vector3;
}

/** Arch centres in metres along the route, one deliberate threshold per beat. */
export const archStations = [3.5, 10.5, 16, 21, 30, 35, 39.5];

// Metres along the spine. All consumers (sweep, rig and lens) use the same
// analytic curve, including between the tessellated cross sections.
export function track(d: number): { x: number; y: number; z: number } {
  const bend = Math.exp(-((d / 12) ** 2));
  const bridge = Math.exp(-(((d - 33) / 3.4) ** 2));
  return {
    x: -d,
    y: .34 * Math.cos(d * .63) * bend + .54 * bridge + .07 * Math.sin(d * .8),
    z: 1.3 * Math.sin(d * .52) * bend - bridge + .25 * Math.sin(d * .76),
  };
}

const WORLD_UP = new Vector3(0, 1, 0);

export function trackFrame(d: number): TrackFrame {
  const p = track(d);
  const a = track(d - .05);
  const b = track(d + .05);
  const tangent = new Vector3(b.x - a.x, b.y - a.y, b.z - a.z).normalize();
  const lateral = new Vector3().crossVectors(WORLD_UP, tangent).normalize();
  const up = new Vector3().crossVectors(tangent, lateral).normalize();
  return { point: new Vector3(p.x, p.y, p.z), tangent, lateral, up };
}

/**
 * Place a perspective camera behind, beside and above the mascot so the arch
 * ahead recedes naturally. The camera basis is offset by the desired pixel
 * position, which makes the sole project exactly to (lens.x, lens.y) at any
 * pitch, FOV or camera distance.
 */
export function framePerspectiveCamera(
  camera: PerspectiveCamera,
  lens: Lens,
  width: number,
  height: number,
): void {
  const frame = trackFrame(lens.distance);
  const fov = Math.min(60, Math.max(30, lens.fov ?? 46));
  const aspect = Math.max(1, width) / Math.max(1, height);
  const tanV = Math.tan(MathUtils.degToRad(fov) / 2);
  const tanH = tanV * aspect;
  const pixelsPerMetre = Math.max(8, lens.zoom);
  const distance = Math.min(
    48,
    Math.max(7, (Math.max(1, height) / (2 * pixelsPerMetre * tanV)) * (lens.depth ?? 1)),
  );

  const elevation = .62 + lens.pitch * 1.15;
  const behind = .55 + lens.pitch * .55;
  const toCamera = frame.tangent.clone().multiplyScalar(-behind)
    .addScaledVector(frame.lateral, 1)
    .addScaledVector(frame.up, elevation)
    .normalize();
  const forward = toCamera.clone().negate();
  let right = new Vector3().crossVectors(forward, WORLD_UP);
  if (right.lengthSq() < 1e-6) right = frame.lateral.clone();
  right.normalize();
  const up = new Vector3().crossVectors(right, forward).normalize();
  const back = forward.clone().negate();

  const u = Math.min(1.25, Math.max(-1.25, (2 * lens.x) / Math.max(1, width) - 1));
  const v = Math.min(1.25, Math.max(-1.25, 1 - (2 * lens.y) / Math.max(1, height)));
  const offset = forward.clone().multiplyScalar(distance)
    .addScaledVector(right, u * distance * tanH)
    .addScaledVector(up, v * distance * tanV);
  camera.position.copy(frame.point).sub(offset);
  camera.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(right, up, back));
  camera.fov = fov;
  camera.aspect = aspect;
  camera.near = .1;
  camera.far = 180;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}

// Cut across the path from back to front. Duplicate seams make the thin ink
// inlay and the bevel crisp without coplanar decals or a material per edge.
const section = [
  [-1, 0, 0xd8d1c5], [-.93, 0, 0xece6da], [.48, 0, 0xfffefa],
  [.67, 0, 0xf5f1e8], [.74, 0, 0x174b38], [.80, 0, 0x174b38], [.87, 0, 0xf5f1e8],
  [.97, 0, 0xfffefa], [1, -.022, 0xece6da], [1, -.025, 0xd8d1c5],
  [1, -.18, 0xbcb6a9], [.97, -.20, 0xaaa699],
] as const;

export function paperGeometry(compact: boolean): BufferGeometry {
  const vertices: number[] = [], colors: number[] = [], indices: number[] = [];
  const tint = new Color();
  const addVertex = (p: Vector3, color: number, shade = 1): number => {
    vertices.push(p.x, p.y, p.z);
    colors.push(...tint.setHex(color).multiplyScalar(shade).toArray());
    return vertices.length / 3 - 1;
  };
  const quad = (a: Vector3, b: Vector3, c: Vector3, d: Vector3, color: number, shade = 1): void => {
    const ia = addVertex(a, color, shade), ib = addVertex(b, color, shade);
    const ic = addVertex(c, color, shade), id = addVertex(d, color, shade);
    indices.push(ia, ib, ic, ia, ic, id);
  };

  const count = compact ? 360 : 720;
  const n = section.length;
  for (let i = 0; i <= count; i++) {
    const d = i / count * 115 - 30;
    const p = track(d);
    const span = .68 + .52 * Math.exp(-((d / 7) ** 2)) + .32 * Math.exp(-(((d - 33) / 3) ** 2));
    // Set back the spine under the jump, leaving two square cut edges.
    const joint = d > 15.375 && d < 15.875;
    const shade = .94 + .055 * Math.cos(d * .94);
    for (let j = 0; j < n; j++) {
      const [z, y, color] = section[j];
      vertices.push(p.x, p.y + y * span - (joint ? .18 : 0), p.z + z * span);
      colors.push(...tint.setHex(joint ? 0x65665c : color).multiplyScalar(shade).toArray());
      if (i && j && (section[j - 1][0] !== z || section[j - 1][1] !== y)) {
        const k = i * n + j;
        indices.push(k - n - 1, k - 1, k, k - n - 1, k, k - n);
      }
    }
  }

  // Two receding folds of stock: visible where the margins open by the
  // portrait and beyond, tapering away entirely behind dense reading areas.
  for (const [centre, radius, depth] of [[0, 11, 1.1], [33, 7, .8]] as const) {
    const rows = compact ? 46 : 90;
    for (let row = 0; row <= rows; row++) {
      const u = 2 * row / rows - 1;
      const d = centre + u * radius;
      const p = track(d);
      const lift = depth * (1 - u * u) ** 2 * (.65 + .35 * Math.sin(1 + d * .85));
      const base = vertices.length / 3;
      const profile = [[-3, .56, 0xd8d1c5], [-2.7, .53, 0xfffefa], [-1.6, -.15, 0xd8d1c5], [-1.5, -.23, 0xc6c0b4], [-1.4, .12, 0xfffefa], [-.25, -.17, 0xece6da]] as const;
      for (const [j, [z, h, color]] of profile.entries()) {
        vertices.push(p.x, p.y - .25 + lift * h, p.z + z * lift);
        colors.push(...tint.setHex(color).toArray());
        if (j && row) {
          const k = base + j, a = k - profile.length;
          indices.push(a - 1, k - 1, k, a - 1, k, a);
        }
      }
    }
  }

  // Pale terrain aprons fall away on both sides of the path. They keep the
  // upper viewport empty for copy while giving the near ground a horizon.
  const ribbons: ReadonlyArray<ReadonlyArray<readonly [number, number, number, number]>> = [
    [
      [-1.05, -.03, 0xf5f1e8, 0], [-1.7, -.08, 0xece6da, .02], [-2.3, -.15, 0xd8d1c5, .04],
      [-3.35, -.22, 0xece6da, .08], [-3.46, -.17, 0x174b38, .08], [-3.58, -.22, 0xd8d1c5, .08],
      [-4.8, -.45, 0xece6da, .22], [-6.8, -.8, 0xd8d1c5, .35],
    ],
    [
      [1.05, -.03, 0xf5f1e8, 0], [1.7, -.09, 0xece6da, .02], [2.4, -.18, 0xd8d1c5, .05],
      [3.4, -.32, 0xece6da, .1], [5, -.55, 0xd8d1c5, .18],
    ],
  ];
  const ribbonRows = compact ? 80 : 150;
  for (const profile of ribbons) {
    let previous: Vector3[] | undefined;
    for (let row = 0; row <= ribbonRows; row++) {
      const d = -30 + (row / ribbonRows) * 115;
      const frame = trackFrame(d);
      const points = profile.map(([lateral, height, , wave]) => {
        const undulation = wave * (Math.sin(d * .45 + lateral * 1.7) + .5 * Math.cos(d * .23 - lateral));
        return frame.point.clone()
          .addScaledVector(frame.lateral, lateral)
          .addScaledVector(frame.up, height + undulation);
      });
      if (previous) {
        for (let j = 0; j < points.length - 1; j++) {
          quad(previous[j], previous[j + 1], points[j + 1], points[j], profile[j][2], .97 + .03 * Math.sin(d * .7 + j));
        }
      }
      previous = points;
    }
  }

  // A small number of thick paper arches. The mascot passes through the
  // opening, and the next arch is already visible, smaller, down the route.
  const archPoint = (frame: TrackFrame, radius: number, angle: number, along: number): Vector3 => (
    frame.point.clone()
      .addScaledVector(frame.lateral, Math.cos(angle) * radius)
      .addScaledVector(frame.up, Math.sin(angle) * radius - .22)
      .addScaledVector(frame.tangent, along)
  );
  const archRadii = [2.6, 2.45, 2.7, 2.5, 2.85, 2.6, 2.75];
  archStations.forEach((centre, station) => {
    const frame = trackFrame(centre);
    const radius = archRadii[station] ?? 2.6;
    const segments = compact ? 12 : 18;
    const halfWidth = .3;
    const outer = (angle: number, along: number): Vector3 => archPoint(frame, radius + .17, angle, along);
    const inner = (angle: number, along: number): Vector3 => archPoint(frame, radius - .17, angle, along);
    for (let i = 0; i < segments; i++) {
      const a0 = Math.PI * i / segments, a1 = Math.PI * (i + 1) / segments;
      quad(outer(a0, -halfWidth), outer(a1, -halfWidth), outer(a1, halfWidth), outer(a0, halfWidth), 0xfffefa, .96);
      quad(inner(a1, -halfWidth), inner(a0, -halfWidth), inner(a0, halfWidth), inner(a1, halfWidth), 0x102e24, .9);
      quad(outer(a0, halfWidth), outer(a1, halfWidth), inner(a1, halfWidth), inner(a0, halfWidth), 0x174b38);
      quad(outer(a1, -halfWidth), outer(a0, -halfWidth), inner(a0, -halfWidth), inner(a1, -halfWidth), 0x174b38);
    }
  });

  // The expansion joint becomes a short canopy tunnel. Its dark inner skin
  // briefly hides the lower rig as it crosses between the end arches.
  {
    const rows = compact ? 8 : 12;
    const segments = compact ? 10 : 16;
    const shell = (radius: number, dark: boolean): void => {
      let previous: Vector3[] | undefined;
      for (let row = 0; row <= rows; row++) {
        const d = 14.7 + (row / rows) * 2.6;
        const frame = trackFrame(d);
        const points = Array.from({ length: segments + 1 }, (_, i) => archPoint(frame, radius, Math.PI * i / segments, 0));
        if (previous) {
          for (let i = 0; i < segments; i++) {
            if (dark) quad(points[i + 1], points[i], previous[i], previous[i + 1], 0x102e24, .82);
            else quad(previous[i], previous[i + 1], points[i + 1], points[i], 0xece6da, .94);
          }
        }
        previous = points;
      }
    };
    shell(2.95, false);
    shell(2.78, true);
  }

  // Four quiet fins on the far side give the route depth without foliage.
  for (const [centre, height] of [[5, 1.9], [18, 2.4], [29, 2], [40, 1.7]] as const) {
    const frame = trackFrame(centre);
    const base = frame.point.clone().addScaledVector(frame.lateral, -3.3).addScaledVector(frame.up, -.1);
    const bottomA = base.clone().addScaledVector(frame.tangent, -.3);
    const bottomB = base.clone().addScaledVector(frame.tangent, .3);
    const topA = bottomA.clone().addScaledVector(frame.up, height).addScaledVector(frame.tangent, .12);
    const topB = bottomB.clone().addScaledVector(frame.up, height * .82).addScaledVector(frame.tangent, -.1);
    quad(bottomA, bottomB, topB, topA, 0xf5f1e8, .95);
    quad(topA, topB, topB.clone().addScaledVector(frame.tangent, -.06), topA.clone().addScaledVector(frame.tangent, -.06), 0x174b38);
  }

  const mesh = new BufferGeometry();
  mesh.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  mesh.setAttribute('color', new Float32BufferAttribute(colors, 3));
  mesh.setIndex(indices);
  return mesh;
}
