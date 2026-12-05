import { Suspense, useEffect, useMemo, type MutableRefObject } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, MeshReflectorMaterial, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Athlete } from './Athlete';
import { SuitGarment } from './SuitGarment';
import type { SuitMode } from './telemetry';
import { useLowPower, useMediaQuery } from '../../lib/hooks';

const TARGET = new THREE.Vector3(0, 0.95, 0);
/** The suit on its own is smaller than the athlete with a barbell, so the camera comes closer. */
const GARMENT_TARGET = new THREE.Vector3(0, 0.86, 0);

/** Frames the athlete for the canvas aspect ratio (narrow screens move the camera back). */
function CameraRig({ hasControls, target, zoom }: { hasControls: boolean; target: THREE.Vector3; zoom: number }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const dist = (aspect < 0.75 ? 6.2 : aspect < 1.15 ? 5 : 4.2) * zoom;
    const dir = new THREE.Vector3(2.3, 0.62, 3.3).normalize();
    camera.position.copy(dir.multiplyScalar(dist).add(target));
    camera.lookAt(target);
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height, hasControls, target, zoom]);
  return null;
}

function Floor({ low }: { low: boolean }) {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[7, 64]} />
        {low ? (
          <meshStandardMaterial color="#0d0d0d" roughness={0.9} metalness={0.2} />
        ) : (
          <MeshReflectorMaterial
            mirror={0.45}
            blur={[280, 90]}
            resolution={512}
            mixBlur={1}
            mixStrength={14}
            roughness={1}
            depthScale={1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.3}
            color="#0c0c0c"
            metalness={0.6}
          />
        )}
      </mesh>
      <gridHelper args={[14, 56, '#FF6B1A', '#5a2a0c']} position-y={0.003} material-transparent material-opacity={0.16} material-depthWrite={false} />
      {!low && <ContactShadows position-y={0.006} opacity={0.65} scale={4} blur={2.2} far={1.6} resolution={512} color="#000000" />}
    </group>
  );
}

export type SuitCanvasProps = {
  mode: SuitMode;
  /** athlete: realistic person squatting (default). garment: the suit on its own. */
  subject?: 'athlete' | 'garment';
  paused?: boolean;
  reducedMotion?: boolean;
  autoRotate?: boolean;
  orbit?: boolean;
  phaseRef?: MutableRefObject<number>;
  className?: string;
  label?: string;
};

export default function SuitCanvas({
  mode,
  subject = 'athlete',
  paused = false,
  reducedMotion = false,
  autoRotate = false,
  orbit = false,
  phaseRef,
  className = '',
  label,
}: SuitCanvasProps) {
  const low = useLowPower();
  // Dev only: ?pose=0.8 freezes the squat at that depth, for screenshots.
  const devPose = useMemo(() => {
    if (!import.meta.env.DEV) return undefined;
    const v = new URLSearchParams(window.location.search).get('pose');
    return v === null ? undefined : { current: Number(v) };
  }, []);
  phaseRef = phaseRef ?? devPose;
  const isMobile = useMediaQuery('(max-width: 768px)');
  const stopped = paused || (reducedMotion && !phaseRef);
  const dpr = useMemo<number | [number, number]>(() => (low ? 1 : [1, 1.75]), [low]);

  return (
    <div
      // `relative` would override an `absolute` passed in (Tailwind orders relative last) and collapse the canvas to 150px.
      className={/\b(absolute|fixed)\b/.test(className) ? className : `relative ${className}`}
      role="img"
      aria-label={label ?? (subject === 'garment' ? '3D model of the TillfAIlure Smart Suit with its sensor pods' : '3D athlete wearing the TillfAIlure Smart Suit doing a back squat')}
    >
      <Canvas
        dpr={dpr}
        frameloop={phaseRef ? 'always' : stopped ? 'demand' : 'always'}
        camera={{ position: [2.3, 1.6, 3.4], fov: 35, near: 0.1, far: 50 }}
        gl={{ antialias: !low, alpha: true, powerPreference: 'high-performance' }}
        style={{ touchAction: orbit ? 'none' : 'pan-y' }}
      >
        <fog attach="fog" args={['#0A0A0A', 5.5, 13]} />
        <ambientLight intensity={0.28} />
        <hemisphereLight args={['#c9d6ff', '#1a0a02', 0.35]} />
        {/* cool white key light */}
        <directionalLight position={[3, 5, 4]} intensity={1.7} color="#E6EEFF" />
        {/* orange rim lights from behind */}
        <directionalLight position={[-3.5, 2.5, -4]} intensity={3.2} color="#FF6B1A" />
        <pointLight position={[1.6, 1.4, -1.8]} intensity={6} distance={6} color="#FF6B1A" />
        {/* Studio reflections generated locally (no download): soft boxes for fabric sheen and the bar. */}
        <Environment resolution={256} frames={1}>
          <Lightformer intensity={1.6} color="#ffffff" position={[0, 4, 3]} scale={[6, 2, 1]} />
          <Lightformer intensity={1.1} color="#dfe8ff" position={[4, 1.5, 2]} rotation-y={-Math.PI / 3} scale={[3, 4, 1]} />
          <Lightformer intensity={2.2} color="#FF6B1A" position={[-4, 1.2, -3]} rotation-y={Math.PI / 4} scale={[3, 4, 1]} />
          <Lightformer intensity={0.6} color="#ffffff" position={[0, -2, 0]} rotation-x={Math.PI / 2} scale={[8, 8, 1]} />
        </Environment>
        <Suspense fallback={null}>
          {subject === 'garment' ? (
            <SuitGarment mode={mode} paused={stopped} reducedMotion={reducedMotion} autoRotate={autoRotate} phaseRef={phaseRef} />
          ) : (
            <Athlete mode={mode} paused={stopped} reducedMotion={reducedMotion} autoRotate={autoRotate} phaseRef={phaseRef} />
          )}
          {/* The mirror floor cannot reflect see-through X-ray materials cleanly, so X-ray uses a matte floor. */}
          <Floor low={low || mode === 'xray'} />
        </Suspense>
        <CameraRig hasControls={orbit} target={subject === 'garment' ? GARMENT_TARGET : TARGET} zoom={subject === 'garment' ? 0.72 : 1} />
        {orbit && (
          <OrbitControls
            makeDefault
            target={subject === 'garment' ? GARMENT_TARGET : TARGET}
            enablePan={false}
            enableZoom={!isMobile}
            minDistance={subject === 'garment' ? 1.6 : 2.4}
            maxDistance={7}
            minPolarAngle={0.35}
            maxPolarAngle={Math.PI / 2 - 0.06}
            enableDamping={!reducedMotion}
          />
        )}
      </Canvas>
    </div>
  );
}
