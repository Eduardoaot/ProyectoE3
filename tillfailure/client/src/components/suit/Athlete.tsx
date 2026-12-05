import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { ALL_PODS, useSuitFx, type PodId } from './suitFx';
import type { SuitMode } from './telemetry';

/*
 * Realistic athlete wearing the Smart Suit, doing a back squat.
 * Model: "X Bot" rigged character (Mixamo, from the three.js examples), recolored as a
 * person in a compression suit. The squat is posed every frame with two-bone IK:
 * the feet stay planted, the hips travel down and back, the hands hold the bar.
 * Model space: +Y up, +Z is the front of the body, +X is the athlete's left. Units: meters.
 */

const MODEL_URL = '/models/athlete.glb';
useGLTF.preload(MODEL_URL);

const DEG = Math.PI / 180;
const X = new THREE.Vector3(1, 0, 0);
const Z = new THREE.Vector3(0, 0, 1);
const Y = new THREE.Vector3(0, 1, 0);
const STANCE = 0.16; // ankle half-width, about shoulder width
const TOE_OUT = 14 * DEG;

const COLORS = {
  suit: new THREE.Color('#1b1b1d'),
  panel: new THREE.Color('#2a2a2e'),
  skin: new THREE.Color('#9b6a50'),
  hair: new THREE.Color('#1a120d'),
  shoe: new THREE.Color('#d8d8d8'),
  sole: new THREE.Color('#2b2b2b'),
};

/** Region of the body a vertex belongs to, from the bone that moves it most. */
function regionColor(bone: string, y: number, z: number) {
  // Short hair: the top and back of the head.
  if (/Head|Eye/.test(bone) && (y > 1.735 || (y > 1.6 && z < -0.04) || (y > 1.68 && z < -0.005))) return COLORS.hair;
  if (/Head|Eye|Neck/.test(bone)) return COLORS.skin;
  if (/Hand/.test(bone)) return COLORS.skin;
  if (/Foot|Toe/.test(bone)) return y < 0.025 ? COLORS.sole : COLORS.shoe;
  // Darker side panels on the torso give the suit some structure.
  return COLORS.suit;
}

function paint(mesh: THREE.SkinnedMesh) {
  const geo = mesh.geometry.clone();
  mesh.geometry = geo;
  const si = geo.getAttribute('skinIndex');
  const sw = geo.getAttribute('skinWeight');
  const pos = geo.getAttribute('position');
  const names = mesh.skeleton.bones.map((b) => b.name.replace('mixamorig', ''));
  const colors = new Float32Array(pos.count * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    let best = 0;
    for (let j = 1; j < 4; j++) if (sw.getComponent(i, j) > sw.getComponent(i, best)) best = j;
    mesh.getVertexPosition(i, v);
    mesh.localToWorld(v);
    const c = regionColor(names[si.getComponent(i, best)], v.y, v.z);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}

type Rest = { q: THREE.Quaternion; p: THREE.Vector3; lq: THREE.Quaternion; lp: THREE.Vector3 };
type PodAnchor = { bone: THREE.Bone; offset: THREE.Vector3; normal: THREE.Vector3; size: number };

/** Where each pod sits: a ray from outside the body toward it, and the bone that carries it. */
const POD_RAYS: Record<PodId, { from: [number, number, number]; dir: 1 | -1; bone: string; size?: number }> = {
  chest: { from: [0, 1.31, 1], dir: -1, bone: 'Spine2' },
  core: { from: [0, 1.29, -1], dir: 1, bone: 'Spine2', size: 1.35 },
  lowerBack: { from: [0, 1.1, -1], dir: 1, bone: 'Spine' },
  leftQuad: { from: [0.088, 0.78, 1], dir: -1, bone: 'LeftUpLeg' },
  rightQuad: { from: [-0.088, 0.78, 1], dir: -1, bone: 'RightUpLeg' },
  leftGlute: { from: [0.085, 0.93, -1], dir: 1, bone: 'Hips' },
  rightGlute: { from: [-0.085, 0.93, -1], dir: 1, bone: 'Hips' },
};

function buildRig(source: THREE.Object3D) {
  const model = cloneSkinned(source) as THREE.Group;
  const bones: Record<string, THREE.Bone> = {};
  const meshes: THREE.SkinnedMesh[] = [];
  model.traverse((o) => {
    if ((o as THREE.Bone).isBone) bones[o.name.replace('mixamorig', '')] = o as THREE.Bone;
    if ((o as THREE.SkinnedMesh).isSkinnedMesh) meshes.push(o as THREE.SkinnedMesh);
  });
  model.updateMatrixWorld(true);

  const bump = makeBump();
  const suit = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.86,
    metalness: 0,
    sheen: 0.8,
    sheenRoughness: 0.7,
    sheenColor: new THREE.Color('#55555c'),
    bumpMap: bump,
    bumpScale: 0.5,
  });
  const joints = suit.clone();
  for (const m of meshes) {
    m.skeleton.update();
    paint(m);
    m.material = m.name.includes('Joints') ? joints : suit;
    m.castShadow = true;
    m.frustumCulled = false;
  }

  const rest: Record<string, Rest> = {};
  for (const [name, b] of Object.entries(bones)) {
    rest[name] = {
      q: b.getWorldQuaternion(new THREE.Quaternion()),
      p: b.getWorldPosition(new THREE.Vector3()),
      lq: b.quaternion.clone(),
      lp: b.position.clone(),
    };
  }

  // Pods: cast a ray at the rest pose to find the suit surface, then keep the point in bone space.
  const ray = new THREE.Raycaster();
  const anchors = {} as Record<PodId, PodAnchor>;
  for (const id of ALL_PODS) {
    const r = POD_RAYS[id];
    const origin = new THREE.Vector3(...r.from);
    const dir = new THREE.Vector3(0, 0, r.dir);
    ray.set(origin, dir);
    const hit = ray.intersectObjects(meshes, false)[0];
    const point = hit ? hit.point.clone() : origin.clone().setZ(0);
    point.addScaledVector(dir, -0.008);
    const bone = bones[r.bone];
    const boneQ = bone.getWorldQuaternion(new THREE.Quaternion()).invert();
    anchors[id] = {
      bone,
      offset: bone.worldToLocal(point.clone()),
      normal: dir.clone().negate().applyQuaternion(boneQ),
      size: r.size ?? 1,
    };
  }

  return { model, bones, rest, anchors, materials: [suit, joints], bump };
}

function makeBump() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = '#808080';
  g.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 3) {
    g.fillStyle = 'rgba(255,255,255,0.28)';
    g.fillRect(x, 0, 1, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(24, 24);
  return tex;
}

/** Two-bone IK: elbow/knee position for root R, target T, segment lengths a and b, bend toward pole. */
function solveJoint(R: THREE.Vector3, T: THREE.Vector3, a: number, b: number, pole: THREE.Vector3, out: THREE.Vector3) {
  const u = new THREE.Vector3().subVectors(T, R);
  const d = Math.min(Math.max(u.length(), Math.abs(a - b) + 1e-4), a + b - 1e-4);
  u.normalize();
  const x = (a * a - b * b + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, a * a - x * x));
  const w = pole.clone().addScaledVector(u, -pole.dot(u)).normalize();
  return out.copy(R).addScaledVector(u, x).addScaledVector(w, h);
}

type Props = {
  mode: SuitMode;
  paused?: boolean;
  reducedMotion?: boolean;
  autoRotate?: boolean;
  phaseRef?: MutableRefObject<number>;
};

export function Athlete({ mode, paused = false, reducedMotion = false, autoRotate = false, phaseRef }: Props) {
  const gltf = useGLTF(MODEL_URL);
  const rig = useMemo(() => buildRig(gltf.scene), [gltf.scene]);
  const fx = useSuitFx({ mode, paused, reducedMotion, phaseRef });

  const turntable = useRef<THREE.Group>(null!);
  const root = useRef<THREE.Group>(null!);
  const bar = useRef<THREE.Group>(null!);
  const podGroups = useRef<Partial<Record<PodId, THREE.Group>>>({});
  const podBodies = useRef<Partial<Record<PodId, THREE.Group>>>({});

  useEffect(
    () => () => {
      rig.materials.forEach((m) => m.dispose());
      rig.bump.dispose();
      rig.model.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).geometry.dispose();
      });
    },
    [rig],
  );

  // X-ray: translucent wireframe body.
  useEffect(() => {
    const xray = mode === 'xray';
    for (const m of rig.materials) {
      m.wireframe = xray;
      m.transparent = xray;
      m.opacity = xray ? 0.28 : 1;
      m.depthWrite = !xray;
      m.emissive.set(xray ? '#3a1806' : '#000000');
      m.needsUpdate = true;
    }
  }, [mode, rig]);

  // Scratch objects reused every frame.
  const tmp = useMemo(
    () => ({
      mq: new THREE.Quaternion(),
      pq: new THREE.Quaternion(),
      q: new THREE.Quaternion(),
      r: new THREE.Quaternion(),
      d: new THREE.Quaternion(),
      v: new THREE.Vector3(),
      a: new THREE.Vector3(),
      b: new THREE.Vector3(),
      c: new THREE.Vector3(),
      e: new THREE.Vector3(),
      n: new THREE.Vector3(),
    }),
    [],
  );

  // Dev only: ?rot=90 turns the athlete, for side-view screenshots.
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const r = new URLSearchParams(window.location.search).get('rot');
    if (r !== null) turntable.current.rotation.y = Number(r) * DEG;
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const { p, hitBottom, repDone } = fx.advance(dt);
    const risky = mode === 'risky';
    const { model, bones, rest, anchors } = rig;

    if (autoRotate && !paused && !reducedMotion) turntable.current.rotation.y += dt * 0.28;

    // Reset to the rest pose.
    for (const [name, b] of Object.entries(bones)) {
      b.quaternion.copy(rest[name].lq);
      b.position.copy(rest[name].lp);
    }
    model.updateMatrixWorld(true);
    model.getWorldQuaternion(tmp.mq);

    /** Gives bone `name` the model-space orientation `qm`. */
    const setModelQuat = (name: string, qm: THREE.Quaternion) => {
      const b = bones[name];
      (b.parent as THREE.Object3D).getWorldQuaternion(tmp.pq);
      b.quaternion.copy(tmp.pq.invert()).multiply(tmp.q.copy(tmp.mq).multiply(qm));
      b.updateMatrixWorld(true);
    };
    const modelPos = (name: string, out: THREE.Vector3) => model.worldToLocal(bones[name].getWorldPosition(out));
    const rotX = (deg: number) => tmp.r.setFromAxisAngle(X, deg * DEG);
    const lean = (name: string, deg: number) => setModelQuat(name, tmp.d.copy(rotX(deg)).multiply(rest[name].q));
    /** Aims a segment so the direction to its child points along `dir` (model space). */
    const aim = (name: string, child: string, dir: THREE.Vector3) => {
      const restDir = tmp.c.subVectors(rest[child].p, rest[name].p).normalize();
      const r = new THREE.Quaternion().setFromUnitVectors(restDir, tmp.n.copy(dir).normalize());
      setModelQuat(name, tmp.d.copy(r).multiply(rest[name].q));
      return r;
    };

    // 1. Hips: down and back from the leg angles, so the planted feet stay put.
    const L1 = rest.LeftLeg.p.distanceTo(rest.LeftUpLeg.p);
    const L2 = rest.LeftFoot.p.distanceTo(rest.LeftLeg.p);
    const shin = 34 * DEG * p;
    const thigh = 76 * DEG * p;
    const ankle = rest.LeftFoot.p;
    // The wider stance shortens the vertical reach a little; knees stay soft when standing.
    const hipY = ankle.y + L2 * Math.cos(shin) + L1 * Math.cos(thigh) - 0.012;
    const hipShiftZ = L2 * Math.sin(shin) - L1 * Math.sin(thigh);
    const hipTarget = tmp.v.copy(rest.Hips.p).add(tmp.a.set(0, Math.min(0, hipY - rest.LeftUpLeg.p.y), hipShiftZ));
    const hips = bones.Hips;
    hips.position.copy((hips.parent as THREE.Object3D).worldToLocal(model.localToWorld(hipTarget.clone())));
    hips.updateMatrixWorld(true);

    // 2. Torso lean; a risky rep also rounds the upper back.
    const round = risky ? p * p : 0;
    lean('Hips', 18 * p);
    lean('Spine', 28 * p + 6 * round);
    lean('Spine1', 36 * p + 16 * round);
    lean('Spine2', 42 * p + 26 * round);
    lean('Neck', 20 * p + 10 * round);
    lean('Head', 4 * p);

    // 3. Legs: knees track over the toes, or cave in during a risky rep.
    const cave = risky ? 0.95 * p * p : 0;
    (['Left', 'Right'] as const).forEach((side) => {
      const s = side === 'Left' ? 1 : -1;
      const H = modelPos(`${side}UpLeg`, new THREE.Vector3());
      const A = rest[`${side}Foot`].p.clone().setX(s * STANCE);
      const pole = new THREE.Vector3(s * (0.32 - 1.2 * cave), 0, 1).normalize();
      const K = solveJoint(H, A, L1, L2, pole, new THREE.Vector3());
      aim(`${side}UpLeg`, `${side}Leg`, K.clone().sub(H));
      aim(`${side}Leg`, `${side}Foot`, A.clone().sub(K));
      setModelQuat(`${side}Foot`, tmp.d.setFromAxisAngle(Y, s * TOE_OUT).multiply(rest[`${side}Foot`].q));
    });

    // 4. Barbell on the upper back, carried by Spine2.
    const s2 = bones.Spine2.getWorldQuaternion(new THREE.Quaternion());
    const s2Model = tmp.mq.clone().invert().multiply(s2);
    const delta2 = s2Model.multiply(rest.Spine2.q.clone().invert());
    const center = modelPos('Spine2', new THREE.Vector3()).add(new THREE.Vector3(0, 0.15, -0.115).applyQuaternion(delta2));
    const axis = X.clone().applyQuaternion(delta2);
    bar.current.position.copy(center);
    bar.current.quaternion.copy(delta2);

    // 5. Arms: hands on the bar, elbows down and back.
    const La = rest.LeftForeArm.p.distanceTo(rest.LeftArm.p);
    const Lb = rest.LeftHand.p.distanceTo(rest.LeftForeArm.p);
    (['Left', 'Right'] as const).forEach((side) => {
      const s = side === 'Left' ? 1 : -1;
      const S = modelPos(`${side}Arm`, new THREE.Vector3());
      const T = center.clone().addScaledVector(axis, s * 0.43);
      const pole = new THREE.Vector3(s * 0.25, -1, -0.55).applyQuaternion(delta2);
      const E = solveJoint(S, T, La, Lb, pole, new THREE.Vector3());
      aim(`${side}Arm`, `${side}ForeArm`, E.clone().sub(S));
      const rf = aim(`${side}ForeArm`, `${side}Hand`, T.clone().sub(E));
      // Hand follows the forearm, fingers curl around the bar.
      const handQ = rf.clone().multiply(rest[`${side}Hand`].q);
      setModelQuat(`${side}Hand`, handQ);
      const curl = new THREE.Quaternion();
      for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) {
        let total = 0;
        [55, 65, 45].forEach((deg, k) => {
          total += deg;
          const name = `${side}Hand${f}${k + 1}`;
          if (!bones[name]) return;
          curl.setFromAxisAngle(Z, -s * total * DEG);
          setModelQuat(name, rf.clone().multiply(curl).multiply(rest[name].q));
        });
      }
    });

    // 6. Pods follow their bones.
    for (const id of ALL_PODS) {
      const g = podGroups.current[id];
      const a = anchors[id];
      if (!g) continue;
      model.worldToLocal(a.bone.localToWorld(g.position.copy(a.offset)));
      const bq = a.bone.getWorldQuaternion(tmp.q);
      const n = tmp.n.copy(a.normal).applyQuaternion(bq).applyQuaternion(tmp.pq.copy(tmp.mq).invert());
      podBodies.current[id]?.quaternion.setFromUnitVectors(Z, n);
    }

    fx.apply(root.current, p, hitBottom, repDone);
  });

  return (
    <group ref={turntable}>
      <group ref={root}>
        <primitive object={rig.model}>
          {ALL_PODS.map((id) =>
            fx.renderPod(id, {
              size: rig.anchors[id].size,
              register: (g) => {
                if (g) podGroups.current[id] = g;
              },
              registerBody: (g) => {
                if (g) podBodies.current[id] = g;
              },
            }),
          )}
          <group ref={bar}>
            <mesh rotation-z={Math.PI / 2} castShadow>
              <cylinderGeometry args={[0.014, 0.014, 2.05, 16]} />
              <meshStandardMaterial color="#a8a8a8" roughness={0.25} metalness={0.95} />
            </mesh>
            {[1, -1].map((s) => (
              <group key={s}>
                <mesh position={[0.84 * s, 0, 0]} rotation-z={Math.PI / 2} castShadow>
                  <cylinderGeometry args={[0.225, 0.225, 0.055, 48]} />
                  <meshStandardMaterial color="#151515" roughness={0.5} metalness={0.35} />
                </mesh>
                <mesh position={[0.875 * s, 0, 0]} rotation-y={Math.PI / 2}>
                  <torusGeometry args={[0.205, 0.004, 6, 64]} />
                  <meshBasicMaterial color="#FF6B1A" toneMapped={false} />
                </mesh>
                <mesh position={[0.79 * s, 0, 0]} rotation-z={Math.PI / 2}>
                  <cylinderGeometry args={[0.032, 0.032, 0.045, 16]} />
                  <meshStandardMaterial color="#a8a8a8" roughness={0.25} metalness={0.95} />
                </mesh>
              </group>
            ))}
          </group>
        </primitive>
        {fx.overlays}
      </group>
    </group>
  );
}
