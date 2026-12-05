import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useThree } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { GOOD_ALERT, RISKY_ALERT, useTelemetry, type SuitMode } from './telemetry';

/*
 * Shared by the realistic athlete (home, how it works) and the suit-only viewer (/suit):
 * sensor pods, vibration rings, X-ray links to the Core Pod and the simulated telemetry
 * that feeds the HUD. All values are simulated for the demo.
 */

export const REP_SECONDS = 3.2;
export const ORANGE = new THREE.Color('#FF6B1A');
export const RED = new THREE.Color('#FF3B3B');

export type PodId = 'chest' | 'lowerBack' | 'leftQuad' | 'rightQuad' | 'leftGlute' | 'rightGlute' | 'core';
export const SENSOR_PODS: PodId[] = ['chest', 'lowerBack', 'leftQuad', 'rightQuad', 'leftGlute', 'rightGlute'];
export const ALL_PODS: PodId[] = [...SENSOR_PODS, 'core'];
/** The suit has no knee pods, so in a risky rep the quad and lower back pods turn red. */
export const RISK_PODS: PodId[] = ['leftQuad', 'rightQuad', 'lowerBack'];
export const POD_LABEL: Record<PodId, string> = {
  chest: 'IMU + EMG, chest',
  lowerBack: 'IMU + EMG, lower back',
  leftQuad: 'IMU + EMG, left quad',
  rightQuad: 'IMU + EMG, right quad',
  leftGlute: 'IMU + EMG, left glute',
  rightGlute: 'IMU + EMG, right glute',
  core: 'Core Pod: Bluetooth + battery',
};
/** Screen-friendly label offsets (model space, meters) relative to each pod. */
export const LABEL_OFFSET: Record<PodId, [number, number, number]> = {
  chest: [0.2, 0.06, 0.06],
  lowerBack: [0, 0.03, -0.12],
  leftQuad: [0.19, 0, 0.02],
  rightQuad: [-0.19, 0, 0.02],
  leftGlute: [0.2, -0.05, -0.06],
  rightGlute: [-0.2, -0.05, -0.06],
  core: [-0.24, 0.12, -0.1],
};

type PodHandles = { group: THREE.Group; mat: THREE.MeshStandardMaterial; glow: THREE.SpriteMaterial };

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const rand = (a: number, b: number) => a + Math.random() * (b - a);

function makeGlowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.18, 'rgba(255,255,255,0.65)');
  grd.addColorStop(0.5, 'rgba(255,255,255,0.15)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

type Args = {
  mode: SuitMode;
  paused: boolean;
  reducedMotion: boolean;
  phaseRef?: MutableRefObject<number>;
};

/**
 * Owns the effect resources and the rep clock. Call `advance` then `apply` once per frame.
 * `root` is the group that holds the rings and the X-ray lines (their positions are in its space).
 */
export function useSuitFx({ mode, paused, reducedMotion, phaseRef }: Args) {
  const { camera, invalidate } = useThree();
  const glowTex = useMemo(makeGlowTexture, []);
  const ringGeo = useMemo(() => new THREE.RingGeometry(0.055, 0.07, 48), []);
  const ringMats = useMemo(
    () =>
      Array.from(
        { length: RISK_PODS.length * 3 },
        () =>
          new THREE.MeshBasicMaterial({ color: '#FF3B3B', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }),
      ),
    [],
  );
  const lineGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SENSOR_PODS.length * 2 * 3), 3));
    return g;
  }, []);
  const lineMat = useMemo(() => new THREE.LineBasicMaterial({ color: '#FF6B1A', transparent: true, opacity: 0.9, toneMapped: false }), []);

  useEffect(
    () => () => {
      glowTex.dispose();
      ringGeo.dispose();
      ringMats.forEach((m) => m.dispose());
      lineGeo.dispose();
      lineMat.dispose();
    },
    [glowTex, ringGeo, ringMats, lineGeo, lineMat],
  );

  const pods = useRef<Partial<Record<PodId, PodHandles>>>({});
  const rings = useRef<THREE.Mesh[]>([]);
  const sim = useRef({
    t: paused || reducedMotion ? REP_SECONDS * 0.3 : 0,
    now: 0,
    lastCycle: 0,
    atBottom: false,
    alertAt: -100,
    hudAt: -1,
    shake: new THREE.Vector3(),
    v: new THREE.Vector3(),
    core: new THREE.Vector3(),
    q: new THREE.Quaternion(),
  });

  useEffect(() => {
    useTelemetry.getState().reset();
  }, []);

  // Telemetry tone follows the mode.
  useEffect(() => {
    const tel = useTelemetry.getState();
    if (mode !== 'risky') {
      tel.set({ alert: GOOD_ALERT, alertTone: 'ok', confidence: 'High', score: Math.max(tel.score, 90) });
    } else {
      tel.set({ score: Math.round(rand(55, 61)), confidence: 'Medium', ...(paused ? { alert: RISKY_ALERT, alertTone: 'risk' as const } : {}) });
    }
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, invalidate]);

  useEffect(() => {
    invalidate();
  }, [paused, invalidate]);

  // Remove any camera shake offset when unmounting.
  useEffect(() => {
    const s = sim.current;
    return () => {
      camera.position.sub(s.shake);
      s.shake.set(0, 0, 0);
    };
  }, [camera]);

  /** Moves the rep clock. Returns squat depth p (0 standing, 1 bottom) and rep events. */
  const advance = (dt: number) => {
    const s = sim.current;
    s.now += dt;
    let p: number;
    let repDone = false;
    let hitBottom = false;
    if (phaseRef) {
      p = clamp01(phaseRef.current);
      if (p > 0.92 && !s.atBottom) {
        s.atBottom = true;
        hitBottom = true;
      } else if (p < 0.08 && s.atBottom) {
        s.atBottom = false;
        repDone = true;
      }
    } else {
      if (!paused) s.t += dt;
      const u = (s.t % REP_SECONDS) / REP_SECONDS;
      p = (1 - Math.cos(u * Math.PI * 2)) / 2;
      const cycle = Math.floor(s.t / REP_SECONDS);
      if (u >= 0.5 && !s.atBottom) {
        s.atBottom = true;
        hitBottom = true;
      }
      if (cycle > s.lastCycle) {
        s.lastCycle = cycle;
        s.atBottom = false;
        repDone = true;
      }
    }
    return { p, hitBottom, repDone };
  };

  /** Telemetry, pod colors, rings, camera shake and X-ray lines for this frame. */
  const apply = (root: THREE.Object3D, p: number, hitBottom: boolean, repDone: boolean) => {
    const s = sim.current;
    const risky = mode === 'risky';
    const tel = useTelemetry.getState();

    if (hitBottom && risky) {
      s.alertAt = s.now;
      tel.set({ alert: RISKY_ALERT, alertTone: 'risk', alertId: tel.alertId + 1 });
    }
    if (repDone) {
      tel.set(
        risky
          ? { reps: tel.reps + 1, score: Math.round(rand(55, 61)), confidence: 'Medium' }
          : { reps: tel.reps + 1, score: Math.round(rand(90, 95)), confidence: 'High', alert: GOOD_ALERT, alertTone: 'ok' },
      );
    }

    // Pods glow orange; risk pods turn red at the bottom of a risky rep.
    const since = s.now - s.alertAt;
    const alertGlow = clamp01(1 - since / 1.3);
    const pulse = 2 + 0.5 * Math.sin(s.now * 4);
    (Object.keys(pods.current) as PodId[]).forEach((id) => {
      const h = pods.current[id];
      if (!h) return;
      const red = risky && RISK_PODS.includes(id) ? Math.max(clamp01((p - 0.55) / 0.25), alertGlow) : 0;
      h.mat.color.copy(ORANGE).lerp(RED, red);
      h.mat.emissive.copy(h.mat.color);
      h.mat.emissiveIntensity = pulse + red;
      h.glow.color.copy(h.mat.color);
      h.glow.opacity = 0.75 + 0.25 * red;
    });

    // Vibration rings: three expanding pulses per risk pod, facing the camera.
    root.getWorldQuaternion(s.q);
    s.q.invert().multiply(camera.quaternion);
    RISK_PODS.forEach((id, pi) => {
      const h = pods.current[id];
      if (!h) return;
      h.group.getWorldPosition(s.v);
      root.worldToLocal(s.v);
      for (let i = 0; i < 3; i++) {
        const ring = rings.current[pi * 3 + i];
        if (!ring) continue;
        const k = (since - i * 0.17) / 0.85;
        const show = risky && k >= 0 && k <= 1;
        ring.visible = show;
        if (!show) continue;
        ring.position.copy(s.v);
        ring.quaternion.copy(s.q);
        ring.scale.setScalar(1 + k * 3.6);
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.95;
      }
    });

    // Short camera shake (0.15 s) when the suit vibrates.
    camera.position.sub(s.shake);
    if (risky && since < 0.15 && !reducedMotion) s.shake.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(0.035);
    else s.shake.set(0, 0, 0);
    camera.position.add(s.shake);

    // X-ray: a line from every sensor pod to the Core Pod.
    if (mode === 'xray') {
      const coreH = pods.current.core;
      const attr = lineGeo.getAttribute('position') as THREE.BufferAttribute;
      if (coreH) {
        coreH.group.getWorldPosition(s.core);
        root.worldToLocal(s.core);
        SENSOR_PODS.forEach((id, i) => {
          const h = pods.current[id];
          if (!h) return;
          h.group.getWorldPosition(s.v);
          root.worldToLocal(s.v);
          attr.setXYZ(i * 2, s.core.x, s.core.y, s.core.z);
          attr.setXYZ(i * 2 + 1, s.v.x, s.v.y, s.v.z);
        });
        attr.needsUpdate = true;
      }
    }

    // Simulated EMG for the HUD, about 12 updates per second.
    if (s.now - s.hudAt > 0.08) {
      s.hudAt = s.now;
      const noise = () => rand(-3, 3);
      tel.set({
        quads: 12 + 78 * p + noise(),
        glutes: 10 + 72 * Math.pow(p, 1.3) + noise(),
        lowerBack: risky ? 15 + 62 * p + noise() : 8 + 26 * p + noise(),
      });
    }
  };

  /** A sensor pod: glowing rounded box, soft glow sprite and an optional X-ray label. */
  const renderPod = (
    id: PodId,
    opts: {
      size?: number;
      position?: [number, number, number];
      /** Rotation of the pod body only; the label keeps model axes. */
      rotation?: [number, number, number];
      register?: (g: THREE.Group | null) => void;
      registerBody?: (g: THREE.Group | null) => void;
    } = {},
  ) => {
    const size = opts.size ?? 1;
    return (
      <group key={id} position={opts.position} ref={(g) => opts.register?.(g)}>
        <group
          rotation={opts.rotation}
          ref={(g) => {
            opts.registerBody?.(g);
            if (!g) return;
            const mesh = g.children[0] as THREE.Mesh;
            const sprite = g.children[1] as THREE.Sprite;
            pods.current[id] = { group: g, mat: mesh.material as THREE.MeshStandardMaterial, glow: sprite.material as THREE.SpriteMaterial };
          }}
        >
        <RoundedBox args={[0.055 * size, 0.055 * size, 0.022 * size]} radius={0.008 * size} smoothness={3}>
          <meshStandardMaterial color={ORANGE} emissive={ORANGE} emissiveIntensity={2} roughness={0.35} toneMapped={false} />
        </RoundedBox>
        <sprite scale={[0.2 * size, 0.2 * size, 1]}>
          <spriteMaterial map={glowTex} color={ORANGE} transparent opacity={0.8} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
        </sprite>
        </group>
        {mode === 'xray' && (
          <Html position={LABEL_OFFSET[id]} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
            <span className="whitespace-nowrap rounded-full border border-orange/60 bg-black/80 px-2 py-0.5 font-sans text-[10px] font-semibold text-orange-light shadow-lg">
              {POD_LABEL[id]}
            </span>
          </Html>
        )}
      </group>
    );
  };

  /** Rings and X-ray lines; render them inside `root`. */
  const overlays = (
    <>
      {ringMats.map((m, i) => (
        <mesh
          key={i}
          geometry={ringGeo}
          material={m}
          visible={false}
          renderOrder={10}
          ref={(r) => {
            if (r) rings.current[i] = r;
          }}
        />
      ))}
      <lineSegments geometry={lineGeo} material={lineMat} visible={mode === 'xray'} frustumCulled={false} />
    </>
  );

  return { advance, apply, renderPod, overlays, pods };
}

/** Knit-like bump texture for fabric (fine vertical ribs with a little noise). */
export function makeKnitBump(size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  g.fillStyle = '#808080';
  g.fillRect(0, 0, size, size);
  for (let x = 0; x < size; x += 4) {
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.fillRect(x, 0, 2, size);
  }
  for (let y = 0; y < size; y += 3) {
    g.fillStyle = `rgba(0,0,0,${0.08 + Math.random() * 0.08})`;
    g.fillRect(0, y, size, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
