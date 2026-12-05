import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { makeKnitBump, useSuitFx } from './suitFx';
import type { SuitMode } from './telemetry';

/*
 * The Smart Suit on its own, as a product shot: a long-sleeve compression top and
 * leggings shown on an invisible mannequin, with orange flatlock seams, the six
 * sensor pods and the Core Pod. Built from lathe profiles (radius by height).
 * Model space: +Y up, +Z front, +X the wearer's left. Units: meters.
 */

type Profile = [number, number][]; // [radius, y]

// Top, from the hem up to the collar. Cross sections are ellipses (wide, shallow).
const TORSO: Profile = [
  [0.152, 0.9],
  [0.148, 0.98],
  [0.139, 1.06],
  [0.144, 1.14],
  [0.157, 1.22],
  [0.167, 1.3],
  [0.168, 1.36],
  [0.158, 1.41],
  [0.132, 1.45],
  [0.094, 1.48],
  [0.07, 1.5],
  [0.068, 1.535],
];
const TORSO_SX = 1.18;
const TORSO_SZ = 0.74;

// Leggings waist, from the crotch up to the waistband.
const PELVIS: Profile = [
  [0.09, 0.74],
  [0.13, 0.77],
  [0.148, 0.8],
  [0.157, 0.84],
  [0.16, 0.9],
  [0.156, 0.96],
  [0.152, 0.995],
];
const PELVIS_SX = 1.12;
const PELVIS_SZ = 0.82;

// One leg, from the ankle up to the hip.
const LEG: Profile = [
  [0.039, 0.1],
  [0.042, 0.16],
  [0.052, 0.27],
  [0.058, 0.37],
  [0.05, 0.48],
  [0.054, 0.54],
  [0.068, 0.64],
  [0.08, 0.74],
  [0.088, 0.82],
  [0.091, 0.87],
];
const LEG_X = 0.088;
const LEG_SZ = 0.92;

// One sleeve, from the cuff (0) up to the shoulder (0.6), along the arm.
const SLEEVE: Profile = [
  [0.033, 0],
  [0.035, 0.03],
  [0.041, 0.12],
  [0.047, 0.22],
  [0.043, 0.29],
  [0.049, 0.36],
  [0.057, 0.46],
  [0.063, 0.54],
  [0.062, 0.6],
];
const SLEEVE_LEN = 0.6;
const SHOULDER: [number, number, number] = [0.172, 1.385, -0.005];
const ARM_ANGLE = 17 * (Math.PI / 180);

/** Radius of a profile at height y (linear between points). */
function radiusAt(profile: Profile, y: number) {
  if (y <= profile[0][1]) return profile[0][0];
  for (let i = 1; i < profile.length; i++) {
    const [r1, y1] = profile[i];
    const [r0, y0] = profile[i - 1];
    if (y <= y1) return r0 + ((y - y0) / (y1 - y0)) * (r1 - r0);
  }
  return profile[profile.length - 1][0];
}

/** Front (+1) or back (-1) surface depth of an elliptical section at lateral offset x. */
function surfaceZ(r: number, sx: number, sz: number, x: number, side: 1 | -1) {
  const k = Math.min(1, Math.abs(x) / (r * sx));
  return side * r * sz * Math.sqrt(1 - k * k);
}

function lathe(profile: Profile, segments = 72) {
  const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
  const curve = new THREE.SplineCurve(pts);
  const geo = new THREE.LatheGeometry(curve.getPoints(profile.length * 8), segments);
  geo.computeVertexNormals();
  return geo;
}

function tube(points: [number, number, number][], radius = 0.0035) {
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), 64, radius, 6, false);
}

function makeLogoTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const g = c.getContext('2d')!;
  g.font = 'bold 64px "Space Grotesk", system-ui, sans-serif';
  g.textBaseline = 'middle';
  const parts: [string, string][] = [
    ['Tillf', '#E8E8E8'],
    ['AI', '#FF6B1A'],
    ['lure', '#E8E8E8'],
  ];
  const total = parts.reduce((w, [t]) => w + g.measureText(t).width, 0);
  let x = (512 - total) / 2;
  for (const [t, color] of parts) {
    g.fillStyle = color;
    g.fillText(t, x, 64);
    x += g.measureText(t).width;
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

type Props = {
  mode: SuitMode;
  paused?: boolean;
  reducedMotion?: boolean;
  autoRotate?: boolean;
  phaseRef?: MutableRefObject<number>;
};

export function SuitGarment({ mode, paused = false, reducedMotion = false, autoRotate = false, phaseRef }: Props) {
  const fx = useSuitFx({ mode, paused, reducedMotion, phaseRef });
  const turntable = useRef<THREE.Group>(null!);
  const root = useRef<THREE.Group>(null!);
  const floatGroup = useRef<THREE.Group>(null!);
  const clock = useRef(0);

  const res = useMemo(() => {
    const bump = makeKnitBump();
    bump.repeat.set(10, 10);
    const fabric = new THREE.MeshPhysicalMaterial({
      color: '#1c1c1f',
      roughness: 0.6,
      metalness: 0,
      sheen: 1,
      sheenRoughness: 0.4,
      sheenColor: new THREE.Color('#77777e'),
      bumpMap: bump,
      bumpScale: 0.8,
      side: THREE.DoubleSide,
    });
    const panel = fabric.clone();
    panel.color.set('#2b2b30');
    const band = fabric.clone();
    band.color.set('#111113');
    band.bumpScale = 1.6;
    const seam = new THREE.MeshBasicMaterial({ color: '#FF6B1A', toneMapped: false });
    const logo = new THREE.MeshBasicMaterial({ map: makeLogoTexture(), transparent: true, toneMapped: false, depthWrite: false });

    const torso = lathe(TORSO);
    const pelvis = lathe(PELVIS);
    const leg = lathe(LEG, 48);
    const sleeve = lathe(SLEEVE, 40);

    // Seams follow the surfaces.
    const sideSeam = (s: 1 | -1) =>
      tube(
        Array.from({ length: 10 }, (_, i) => {
          const y = 0.92 + (i / 9) * (1.39 - 0.92);
          return [s * radiusAt(TORSO, y) * TORSO_SX * 1.006, y, 0] as [number, number, number];
        }),
      );
    // Front panel: from each shoulder down to the sternum.
    const panelSeam = (s: 1 | -1, front: 1 | -1) =>
      tube(
        Array.from({ length: 9 }, (_, i) => {
          const t = i / 8;
          const y = 1.44 - t * 0.3;
          const x = s * (0.13 - t * 0.11);
          const r = radiusAt(TORSO, y) * 1.006;
          return [x, y, surfaceZ(r, TORSO_SX, TORSO_SZ, x, front)] as [number, number, number];
        }),
      );
    const legSeam = (s: 1 | -1) =>
      tube(
        Array.from({ length: 10 }, (_, i) => {
          const y = 0.12 + (i / 9) * (0.84 - 0.12);
          return [s * (LEG_X + radiusAt(LEG, y) * 1.01), y, 0] as [number, number, number];
        }),
      );
    // Curved line over each knee (the inner thigh panel).
    const kneeSeam = (s: 1 | -1) =>
      tube(
        Array.from({ length: 9 }, (_, i) => {
          const t = i / 8;
          const y = 0.53 - Math.sin(t * Math.PI) * 0.05;
          const a = (-0.9 + t * 1.8) * (Math.PI / 2);
          const r = radiusAt(LEG, y) * 1.012;
          return [s * LEG_X + Math.sin(a) * r, y, Math.cos(a) * r * LEG_SZ] as [number, number, number];
        }),
      );
    const sleeveSeam = tube(
      Array.from({ length: 8 }, (_, i) => {
        const y = 0.02 + (i / 7) * 0.56;
        return [radiusAt(SLEEVE, y) * 1.01, y, 0] as [number, number, number];
      }),
    );

    const seams = [sideSeam(1), sideSeam(-1), panelSeam(1, 1), panelSeam(-1, 1), panelSeam(1, -1), panelSeam(-1, -1), legSeam(1), legSeam(-1), kneeSeam(1), kneeSeam(-1)];

    const waistband = new THREE.TorusGeometry(0.152, 0.013, 12, 72);
    const cuff = new THREE.TorusGeometry(0.034, 0.006, 8, 32);
    const ankleCuff = new THREE.TorusGeometry(0.039, 0.006, 8, 32);
    const collar = new THREE.TorusGeometry(0.068, 0.008, 8, 48);

    return { bump, fabric, panel, band, seam, logo, torso, pelvis, leg, sleeve, seams, sleeveSeam, waistband, cuff, ankleCuff, collar };
  }, []);

  useEffect(
    () => () => {
      res.bump.dispose();
      res.logo.map?.dispose();
      [res.fabric, res.panel, res.band, res.seam, res.logo].forEach((m) => m.dispose());
      [res.torso, res.pelvis, res.leg, res.sleeve, res.sleeveSeam, res.waistband, res.cuff, res.ankleCuff, res.collar, ...res.seams].forEach((g) => g.dispose());
    },
    [res],
  );

  // X-ray: translucent wireframe fabric.
  useEffect(() => {
    const xray = mode === 'xray';
    for (const m of [res.fabric, res.panel, res.band]) {
      m.wireframe = xray;
      m.transparent = xray;
      m.opacity = xray ? 0.3 : 1;
      m.depthWrite = !xray;
      // Double-sided translucent fabric shows up as a black block in the floor reflection.
      m.side = xray ? THREE.FrontSide : THREE.DoubleSide;
      m.emissive.set(xray ? '#3a1806' : '#000000');
      m.needsUpdate = true;
    }
  }, [mode, res]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const { p, hitBottom, repDone } = fx.advance(dt);
    if (!paused && !reducedMotion) {
      clock.current += dt;
      if (autoRotate) turntable.current.rotation.y += dt * 0.3;
    }
    floatGroup.current.position.y = 0.06 + Math.sin(clock.current * 1.3) * 0.012;
    fx.apply(root.current, p, hitBottom, repDone);
  });

  const torsoZ = (x: number, y: number, side: 1 | -1, lift = 0.009) => surfaceZ(radiusAt(TORSO, y), TORSO_SX, TORSO_SZ, x, side) + side * lift;
  const pelvisZ = (x: number, y: number) => surfaceZ(radiusAt(PELVIS, y), PELVIS_SX, PELVIS_SZ, x, -1) - 0.01;
  const legFrontZ = (y: number) => radiusAt(LEG, y) * LEG_SZ + 0.01;

  return (
    <group ref={turntable}>
      <group ref={root}>
        <group ref={floatGroup}>
          {/* Top */}
          <mesh geometry={res.torso} material={res.fabric} scale={[TORSO_SX, 1, TORSO_SZ]} castShadow />
          <mesh geometry={res.collar} material={res.band} position={[0, 1.535, 0]} rotation-x={Math.PI / 2} scale={[1, TORSO_SZ / 0.95, 1]} />
          {([1, -1] as const).map((s) => (
            <group key={`arm${s}`} position={[s * SHOULDER[0], SHOULDER[1], SHOULDER[2]]} rotation-z={s * ARM_ANGLE}>
              <mesh material={res.fabric} scale={[1, 0.85, 0.88]} castShadow>
                <sphereGeometry args={[0.062, 32, 20]} />
              </mesh>
              <group position-y={-SLEEVE_LEN} rotation-y={s === 1 ? 0 : Math.PI}>
                <mesh geometry={res.sleeve} material={res.fabric} scale={[1, 1, 0.9]} castShadow />
                <mesh geometry={res.sleeveSeam} material={res.seam} />
                <mesh geometry={res.cuff} material={res.seam} position-y={0.004} rotation-x={Math.PI / 2} scale={[1, 0.9, 1]} />
              </group>
            </group>
          ))}
          {res.seams.slice(0, 6).map((g, i) => (
            <mesh key={`ts${i}`} geometry={g} material={res.seam} />
          ))}
          {/* Chest logo */}
          <mesh material={res.logo} position={[0.075, 1.385, torsoZ(0.075, 1.385, 1, 0.004)]} rotation-y={0.32}>
            <planeGeometry args={[0.11, 0.0275]} />
          </mesh>

          {/* Leggings */}
          <mesh geometry={res.pelvis} material={res.panel} scale={[PELVIS_SX, 1, PELVIS_SZ]} castShadow />
          <mesh geometry={res.waistband} material={res.band} position={[0, 0.978, 0]} rotation-x={Math.PI / 2} scale={[PELVIS_SX, PELVIS_SZ, 1]} />
          <mesh position={[0, 0.958, 0]} rotation-x={Math.PI / 2} scale={[PELVIS_SX * 1.02, PELVIS_SZ * 1.02, 1]} material={res.seam}>
            <torusGeometry args={[0.156, 0.0025, 6, 96]} />
          </mesh>
          {([1, -1] as const).map((s) => (
            <group key={`leg${s}`} position-x={s * LEG_X}>
              <mesh geometry={res.leg} material={res.panel} scale={[1, 1, LEG_SZ]} castShadow />
              <mesh geometry={res.ankleCuff} material={res.seam} position-y={0.104} rotation-x={Math.PI / 2} scale={[1, LEG_SZ, 1]} />
            </group>
          ))}
          {res.seams.slice(6).map((g, i) => (
            <mesh key={`ls${i}`} geometry={g} material={res.seam} />
          ))}

          {/* Sensor pods and the Core Pod */}
          {fx.renderPod('chest', { position: [0, 1.3, torsoZ(0, 1.3, 1)] })}
          {fx.renderPod('core', { position: [0, 1.31, torsoZ(0, 1.31, -1, 0.012)], rotation: [0, Math.PI, 0], size: 1.35 })}
          {fx.renderPod('lowerBack', { position: [0, 1.08, torsoZ(0, 1.08, -1)], rotation: [0, Math.PI, 0] })}
          {fx.renderPod('leftQuad', { position: [LEG_X, 0.68, legFrontZ(0.68)] })}
          {fx.renderPod('rightQuad', { position: [-LEG_X, 0.68, legFrontZ(0.68)] })}
          {fx.renderPod('leftGlute', { position: [0.085, 0.86, pelvisZ(0.085, 0.86)], rotation: [0, Math.PI, 0] })}
          {fx.renderPod('rightGlute', { position: [-0.085, 0.86, pelvisZ(-0.085, 0.86)], rotation: [0, Math.PI, 0] })}
        </group>
        {fx.overlays}
      </group>
    </group>
  );
}
