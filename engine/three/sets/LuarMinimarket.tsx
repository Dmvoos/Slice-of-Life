import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { interpolate } from 'remotion';
import { THEME } from '../../theme';
import type { ActorSlotId, CameraPresetId, StageState } from '../../schema/timeline.schema';
import type { CameraPresetConfig, SlotTransform } from './KasirMinimarket';
import { useRoundedBox } from '../geometry';
import { getRoughnessVariationMap } from '../materials';
import { MotorMatic } from '../props/MotorMatic';

// ============================================================================
// SEMANTIC SLOTS FOR LUAR MINIMARKET (Outdoor Sidewalk, Parking & Tukang Parkir)
// ============================================================================
export const LUAR_SLOTS: Partial<Record<ActorSlotId, SlotTransform>> = {
  pintu_luar: {
    position: [0.0, 0, -0.58],
    rotationY: 0.08,
  },
  trotoar_tengah: {
    position: [0.24, 0, 1.02],
    rotationY: 0.12,
  },
  area_tukang_parkir: {
    position: [1.74, 0, 1.06],
    rotationY: -0.26,
  },
  depan_kasir: { position: [0.24, 0, 1.02], rotationY: 0.12 },
  belakang_kasir: { position: [0, 0, -2.5], rotationY: 0 },
  antrean_1: { position: [-2.2, 0, -2.5], rotationY: 0 },
  antrean_2: { position: [2.2, 0, -2.5], rotationY: 0 },
};

// ============================================================================
// 9:16 CINEMATIC EYE-LEVEL OUTDOOR CAMERA PRESETS (180-Deg Rule + Motor Row)
// Front-3/4 eye/chest-level angles: NEVER behind Hero's head, NEVER CCTV top-down
// ============================================================================
export const LUAR_CAMERAS: Partial<Record<CameraPresetId, CameraPresetConfig>> = {
  outdoor_wide_exit: {
    position: [2.2, 1.48, 4.55],
    lookAt: [-0.46, 1.4, 0.78],
    fov: 42,
    easing: 'outCubic',
  },
  outdoor_parkir_gratis: {
    position: [0.76, 1.54, 6.28],
    lookAt: [0.78, 1.41, 0.85],
    dollyEndPosition: [0.72, 1.53, 6.05],
    dollyEndLookAt: [0.78, 1.42, 0.85],
    fov: 48,
    fovEnd: 46,
    easing: 'outCubic',
  },
  outdoor_exit_walk: {
    position: [-1.85, 1.46, 2.25],
    lookAt: [0.06, 1.32, -0.15],
    dollyEndPosition: [-2.08, 1.48, 3.15],
    dollyEndLookAt: [0.2, 1.36, 0.95],
    fov: 39,
    easing: 'outCubic',
  },
  macro_insert_hp: {
    position: [1.35, 1.38, 2.95],
    lookAt: [0.2, 1.26, 1.02],
    dollyEndPosition: [1.25, 1.36, 2.78],
    dollyEndLookAt: [0.2, 1.27, 1.02],
    fov: 35,
    easing: 'outCubic',
  },
  outdoor_phone_pov_pullback: {
    position: [1.45, 1.42, 3.05],
    lookAt: [0.0, 1.28, 1.02],
    dollyEndPosition: [2.15, 1.46, 3.95],
    dollyEndLookAt: [-0.45, 1.28, 0.85],
    fov: 36,
    fovEnd: 40,
    easing: 'outCubic',
  },
  outdoor_phone_green: {
    position: [1.95, 1.46, 3.55],
    lookAt: [-0.25, 1.28, 1.02],
    dollyEndPosition: [1.78, 1.44, 3.25],
    dollyEndLookAt: [-0.18, 1.29, 1.02],
    fov: 35,
    easing: 'outCubic',
  },
  outdoor_punchline_shock: {
    position: [1.85, 1.46, 4.25],
    lookAt: [-0.2, 1.41, 0.85],
    dollyEndPosition: [1.72, 1.45, 4.05],
    dollyEndLookAt: [-0.18, 1.42, 0.85],
    fov: 37,
    fovEnd: 35.3,
    easing: 'inOutSine',
  },
  hero_gloom_freeze: {
    position: [1.85, 1.46, 4.25],
    lookAt: [-0.2, 1.41, 0.85],
    dollyEndPosition: [1.72, 1.45, 4.05],
    dollyEndLookAt: [-0.18, 1.42, 0.85],
    fov: 37,
    fovEnd: 35.3,
    easing: 'inOutSine',
  },
};

function createAsphaltTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#3B3F46';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOutdoorSignTexture(
  bg: string,
  fg: string,
  line1: string,
  line2?: string,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    if (line2) {
      ctx.font = '900 32px sans-serif';
      ctx.fillText(line1, 128, 56);
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(line2, 128, 96);
    } else {
      ctx.font = '900 36px sans-serif';
      ctx.fillText(line1, 128, 76);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createFreeParkingSignTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');
  if (ctx) {
    // Clean high-contrast sign face
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 512, 384);
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 12;
    ctx.strokeRect(8, 8, 496, 368);

    // Top green header
    ctx.fillStyle = '#15803D';
    ctx.fillRect(14, 14, 484, 118);

    // Blue P badge
    ctx.fillStyle = '#1D4ED8';
    ctx.beginPath();
    ctx.roundRect(30, 30, 86, 86, 16);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 62px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('P', 73, 95);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 58px sans-serif';
    ctx.fillText('PARKIR', 300, 92);

    // Bold GRATIS centerpiece
    ctx.fillStyle = '#DC2626';
    ctx.font = '900 96px sans-serif';
    ctx.fillText('GRATIS', 256, 240);

    // Bottom yellow ribbon
    ctx.fillStyle = '#FACC15';
    ctx.fillRect(24, 286, 464, 72);
    ctx.fillStyle = '#0F172A';
    ctx.font = '900 32px sans-serif';
    ctx.fillText('KHUSUS PELANGGAN', 256, 333);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface LuarMinimarketSetProps {
  stageState?: StageState;
  framesIntoBeat?: number;
  fps?: number;
  isWalkingOut?: boolean;
}

// ============================================================================
// PROCEDURAL MINIATURE DIORAMA SET 2: LUAR MINIMARKET (Parking + 3-Layer Depth)
// ============================================================================
export const LuarMinimarketSet: React.FC<LuarMinimarketSetProps> = ({
  stageState,
  framesIntoBeat = 0,
  fps = 30,
  isWalkingOut = false,
}) => {
  const awningGeom = useRoundedBox(7.2, 0.56, 0.98, 4, 0.04);
  const planterGeom = useRoundedBox(0.56, 0.44, 0.56, 4, 0.04);
  const signBoardGeom = useRoundedBox(0.62, 1.05, 0.14, 3, 0.025);
  const trashBinGeom = useRoundedBox(0.4, 0.64, 0.4, 4, 0.04);

  const asphaltTex = useMemo(() => createAsphaltTexture(), []);
  const parkingSignTex = useMemo(
    () => createOutdoorSignTexture('#1976D2', '#FFFFFF', 'PARKIR', 'MOTOR'),
    [],
  );
  const freeParkingSignTex = useMemo(() => createFreeParkingSignTexture(), []);
  const doorStickerTex = useMemo(
    () => createOutdoorSignTexture('#FFFFFF', '#1976D2', 'DORONG', 'BUKA 24 JAM'),
    [],
  );

  useEffect(() => {
    return () => {
      asphaltTex.dispose();
      parkingSignTex.dispose();
      freeParkingSignTex.dispose();
      doorStickerTex.dispose();
    };
  }, [asphaltTex, parkingSignTex, freeParkingSignTex, doorStickerTex]);

  const effectiveDoorState = stageState?.doorState ?? (isWalkingOut ? 'opening' : 'closed');
  const doorSlide =
    effectiveDoorState === 'open'
      ? 0.44
      : effectiveDoorState === 'opening'
        ? interpolate(framesIntoBeat, [0, Math.round(fps * 0.45)], [0, 0.44], {
            easing: THEME.easings.outCubic,
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : 0;
  const showFreeParkingSign = stageState?.parkingSignVisible !== false;
  const asphaltRoughMap = useMemo(() => getRoughnessVariationMap('asphalt_coarse', 5, 3), []);
  const sidewalkRoughMap = useMemo(() => getRoughnessVariationMap('tile_floor', 2, 2), []);
  const wallRoughMap = useMemo(() => getRoughnessVariationMap('wall_matte', 4, 2), []);

  return (
    <group>
      {/* Soft distant atmospheric fog (leaves parking lot 100% crisp) */}
      <fog attach="fog" args={['#C8DCE8', 11, 26]} />

      {/* DIORAMA BASE PLINTH */}
      <mesh position={[-0.6, -0.16, 1.4]} receiveShadow>
        <boxGeometry args={[12.5, 0.3, 10.5]} />
        <meshStandardMaterial color="#23262E" roughness={0.92} />
      </mesh>

      {/* ===================================================================== */}
      {/* LAYER 3 FAR BACKGROUND: SKY CLOUDS & LOW-SATURATION URBAN RUKO        */}
      {/* ===================================================================== */}
      {/* Stylized Matte Low-Poly Clouds high in distant sky */}
      {[
        { pos: [-3.4, 4.9, -8.2] as [number, number, number], s: 1.0 },
        { pos: [1.8, 5.4, -8.6] as [number, number, number], s: 1.2 },
        { pos: [5.2, 4.5, -8.0] as [number, number, number], s: 0.85 },
      ].map((cloud, idx) => (
        <group key={`cloud_${idx}`} position={cloud.pos} scale={[cloud.s, cloud.s, cloud.s]}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.72, 12, 10]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.95} />
          </mesh>
          <mesh position={[-0.62, -0.14, 0.05]}>
            <sphereGeometry args={[0.52, 12, 10]} />
            <meshStandardMaterial color="#F1F5F9" roughness={0.95} />
          </mesh>
          <mesh position={[0.65, -0.12, 0.04]}>
            <sphereGeometry args={[0.56, 12, 10]} />
            <meshStandardMaterial color="#F1F5F9" roughness={0.95} />
          </mesh>
        </group>
      ))}

      <group position={[-2.2, 0, -6.2]}>
        {[
          { x: -4.2, w: 2.2, h: 4.0, col: '#94A3B8' },
          { x: -1.8, w: 2.0, h: 3.4, col: '#A0AEC0' },
          { x: 4.5, w: 2.4, h: 4.2, col: '#8FA0B5' },
          { x: 7.0, w: 2.0, h: 3.6, col: '#9BAAB9' },
        ].map((b, idx) => (
          <mesh key={`ruko_${idx}`} position={[b.x, b.h / 2, 0]}>
            <boxGeometry args={[b.w, b.h, 1.4]} />
            <meshStandardMaterial color={b.col} roughness={0.95} />
          </mesh>
        ))}
      </group>

      {/* ===================================================================== */}
      {/* LAYER 2 MIDGROUND: SIDE STREET, TREES & LAMP POST                     */}
      {/* ===================================================================== */}
      {/* Side Street & Opposite Sidewalk beyond Left Parking Edge (-X) */}
      <mesh position={[-6.2, -0.025, 1.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3.4, 10.5]} />
        <meshStandardMaterial color="#454A54" roughness={0.94} />
      </mesh>
      {[-1.5, 0.5, 2.5, 4.5].map((dz, idx) => (
        <mesh key={`dash_${idx}`} position={[-6.2, -0.015, dz]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.12, 0.95]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.85} />
        </mesh>
      ))}

      {/* Procedural Multi-Tiered Stylized Tropical Trees along Left/Back Curb */}
      {[
        { pos: [-5.1, 0, 1.4] as [number, number, number], s: 1.0 },
        { pos: [-4.9, 0, -1.6] as [number, number, number], s: 1.15 },
        { pos: [3.8, 0, -1.5] as [number, number, number], s: 0.95 },
      ].map((tree, idx) => (
        <group key={`tree_${idx}`} position={tree.pos} scale={[tree.s, tree.s, tree.s]}>
          {/* Tree Pit Curb */}
          <mesh position={[0, 0.04, 0]} receiveShadow>
            <cylinderGeometry args={[0.36, 0.4, 0.08, 10]} />
            <meshStandardMaterial color="#5C4B42" roughness={0.92} />
          </mesh>
          {/* Tapered Trunk + Branch */}
          <mesh position={[0, 0.92, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.14, 1.78, 10]} />
            <meshStandardMaterial color="#6D5444" roughness={0.9} />
          </mesh>
          <mesh position={[0.16, 1.45, 0.05]} rotation={[0, 0, -0.52]} castShadow>
            <cylinderGeometry args={[0.04, 0.065, 0.52, 8]} />
            <meshStandardMaterial color="#6D5444" roughness={0.9} />
          </mesh>
          {/* Overlapping Multi-Tiered Foliage Clusters */}
          <mesh position={[0, 1.92, 0]} scale={[1.15, 0.82, 1.15]} castShadow>
            <dodecahedronGeometry args={[0.62, 1]} />
            <meshStandardMaterial color="#4D7A54" roughness={0.88} />
          </mesh>
          <mesh position={[-0.32, 1.78, 0.18]} scale={[1.05, 0.78, 1.0]} castShadow>
            <dodecahedronGeometry args={[0.42, 1]} />
            <meshStandardMaterial color="#5D8A62" roughness={0.88} />
          </mesh>
          <mesh position={[0.34, 1.88, -0.12]} scale={[1.0, 0.8, 1.05]} castShadow>
            <dodecahedronGeometry args={[0.46, 1]} />
            <meshStandardMaterial color="#5F8E65" roughness={0.88} />
          </mesh>
          <mesh position={[0.06, 2.34, 0.08]} scale={[1.05, 0.78, 1.05]} castShadow>
            <dodecahedronGeometry args={[0.48, 1]} />
            <meshStandardMaterial color="#71A176" roughness={0.86} />
          </mesh>
        </group>
      ))}

      {/* STREET LAMP POST */}
      <group position={[-4.7, 0, 2.2]}>
        <mesh position={[0, 1.65, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.065, 3.3, 12]} />
          <meshStandardMaterial color="#38414E" roughness={0.6} metalness={0.3} />
        </mesh>
        <mesh position={[0.28, 3.25, 0]}>
          <boxGeometry args={[0.62, 0.06, 0.12]} />
          <meshStandardMaterial color="#38414E" roughness={0.6} />
        </mesh>
        <mesh position={[0.48, 3.19, 0]}>
          <boxGeometry args={[0.24, 0.04, 0.14]} />
          <meshStandardMaterial color="#FFF7E2" emissive="#FFE3A8" emissiveIntensity={0.85} />
        </mesh>
      </group>

      {/* ===================================================================== */}
      {/* SIDEWALK (TROTOAR) & YELLOW-CHARCOAL KANSTIN                          */}
      {/* ===================================================================== */}
      {Array.from({ length: 6 }).map((_, ix) =>
        Array.from({ length: 4 }).map((__, iz) => {
          const even = (ix + iz) % 2 === 0;
          return (
            <mesh
              key={`sw_${ix}_${iz}`}
              position={[-0.75 + ix * 0.84, 0.004, -1.0 + iz * 0.82]}
              rotation={[-Math.PI / 2, 0, 0]}
              receiveShadow
            >
              <planeGeometry args={[0.82, 0.8]} />
              <meshStandardMaterial
                color={even ? '#D8D2C7' : '#CCC6BA'}
                roughness={0.9}
                roughnessMap={sidewalkRoughMap}
              />
            </mesh>
          );
        }),
      )}

      {/* Tactile Yellow Guiding Strip on Sidewalk Edge */}
      <mesh position={[1.45, 0.008, 1.56]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[4.6, 0.18]} />
        <meshStandardMaterial color="#EAB308" roughness={0.82} />
      </mesh>

      {Array.from({ length: 8 }).map((_, i) => (
        <mesh
          key={`curb_${i}`}
          position={[-0.85 + i * 0.7, 0.05, 1.92]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.69, 0.12, 0.24]} />
          <meshStandardMaterial color={i % 2 === 0 ? '#E2B446' : '#313640'} roughness={0.82} />
        </mesh>
      ))}

      {/* ===================================================================== */}
      {/* ASPHALT PARKING LOT, BAY LINES, SIGN & 4 MOTOR MATIC SCOOTERS         */}
      {/* Left-Side + Front Parking Apron so motorcycles appear behind Hero!    */}
      {/* ===================================================================== */}
      <mesh position={[-1.0, -0.02, 2.25]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10.8, 4.9]} />
        <meshStandardMaterial map={asphaltTex} roughness={0.95} roughnessMap={asphaltRoughMap} />
      </mesh>

      {/* Wheel Stoppers inside Parking Bays */}
      {[-3.16, -2.5, -1.84, -1.18].map((px, idx) => (
        <mesh key={`stopper_${idx}`} position={[px, 0.015, -0.45]} rotation={[0, 0.24, 0]} castShadow>
          <boxGeometry args={[0.42, 0.06, 0.1]} />
          <meshStandardMaterial color={idx % 2 === 0 ? '#EAB308' : '#334155'} roughness={0.88} />
        </mesh>
      ))}

      {/* White Parking Bay Lines on Left Parking Apron (safe clearance behind Hero) */}
      {[-3.49, -2.83, -2.17, -1.51, -0.85].map((px, idx) => (
        <mesh key={`bay_${idx}`} position={[px, -0.012, 0.24]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.07, 1.45]} />
          <meshStandardMaterial color="#E0E4E8" roughness={0.85} />
        </mesh>
      ))}

      {/* 4 Procedural MotorMatic Scooters Parked in Row (Clear separation behind Hero!) */}
      <MotorMatic
        position={[-1.18, -0.02, 0.18]}
        rotationY={0.25}
        color="#B71C1C"
        hasHelmet
        plateText="B 4821 KSR"
      />
      <MotorMatic
        position={[-1.84, -0.02, 0.22]}
        rotationY={0.22}
        color="#263238"
        hasHelmet={false}
        plateText="B 6109 JKT"
      />
      <MotorMatic
        position={[-2.5, -0.02, 0.26]}
        rotationY={0.28}
        color="#ECEFF1"
        hasHelmet
        plateText="B 3392 RKA"
      />
      <MotorMatic
        position={[-3.16, -0.02, 0.3]}
        rotationY={0.24}
        color="#1565C0"
        hasHelmet={false}
        plateText="B 5120 DPK"
      />

      {/* Parking Sign Post ("PARKIR MOTOR") on far-left bay edge so it never blocks motorcycles */}
      <group position={[-3.55, 0, 1.15]} rotation={[0, 0.35, 0]}>
        <mesh position={[0, 0.65, 0]} castShadow>
          <cylinderGeometry args={[0.025, 0.03, 1.3, 8]} />
          <meshStandardMaterial color="#475569" roughness={0.5} metalness={0.5} />
        </mesh>
        <mesh position={[0, 1.25, 0]} castShadow>
          <boxGeometry args={[0.42, 0.24, 0.03]} />
          <meshStandardMaterial color="#1976D2" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.25, 0.018]}>
          <planeGeometry args={[0.38, 0.2]} />
          <meshBasicMaterial map={parkingSignTex} />
        </mesh>
      </group>

      {/* 2 Orange-White Traffic Cones at Parking Edge */}
      {[-4.45, 0.95].map((cx, idx) => (
        <group key={`cone_${idx}`} position={[cx, 0.01, 2.18]}>
          <mesh position={[0, 0.02, 0]} castShadow>
            <boxGeometry args={[0.26, 0.04, 0.26]} />
            <meshStandardMaterial color="#FB8C00" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.18, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.11, 0.32, 12]} />
            <meshStandardMaterial color="#FB8C00" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.18, 0]}>
            <cylinderGeometry args={[0.068, 0.088, 0.08, 12]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
          </mesh>
        </group>
      ))}

      {/* ===================================================================== */}
      {/* MINIMARKET EXTERIOR STOREFRONT FACADE (z = -1.45)                     */}
      {/* ===================================================================== */}
      <group position={[0, 0, -1.45]}>
        <mesh position={[0, 1.95, -0.14]} receiveShadow castShadow>
          <boxGeometry args={[7.4, 3.9, 0.28]} />
          <meshStandardMaterial color="#ECE6DC" roughness={0.89} roughnessMap={wallRoughMap} />
        </mesh>

        {/* Left & Right Glass Storefront Windows + Promo Poster Stickers */}
        {[-2.15, 2.15].map((wx, idx) => (
          <group key={`win_${idx}`} position={[wx, 1.32, 0.02]}>
            <mesh>
              <boxGeometry args={[2.0, 2.05, 0.08]} />
              <meshStandardMaterial color="#464E5A" roughness={0.5} metalness={0.35} />
            </mesh>
            <mesh position={[0, 0, 0.045]}>
              <planeGeometry args={[1.84, 1.88]} />
              <meshStandardMaterial
                color="#A6C2D1"
                emissive="#FFE7C2"
                emissiveIntensity={0.32}
                roughness={0.18}
                metalness={0.12}
              />
            </mesh>
            <group position={[idx === 0 ? 0.35 : -0.35, 0.28, 0.052]}>
              <mesh>
                <planeGeometry args={[0.48, 0.64]} />
                <meshBasicMaterial color="#FAF6EE" />
              </mesh>
              <mesh position={[0, 0.22, 0.002]}>
                <planeGeometry args={[0.48, 0.18]} />
                <meshBasicMaterial color="#D32F2F" />
              </mesh>
              <mesh position={[0, -0.05, 0.002]}>
                <planeGeometry args={[0.38, 0.16]} />
                <meshBasicMaterial color="#FBC02D" />
              </mesh>
            </group>
          </group>
        ))}

        {/* CENTRAL ANIMATED DOUBLE SLIDING GLASS DOOR + DORONG/24H DECAL */}
        <group position={[0, 1.25, 0.03]}>
          <mesh>
            <boxGeometry args={[1.72, 2.48, 0.1]} />
            <meshStandardMaterial color="#38404B" roughness={0.48} metalness={0.4} />
          </mesh>
          {/* Warm Store Interior Visible Behind Open Door (placed cleanly in front of frame box) */}
          <mesh position={[0, -0.02, 0.056]}>
            <planeGeometry args={[1.48, 2.26]} />
            <meshStandardMaterial color="#FFF3D6" emissive="#FFE2B0" emissiveIntensity={0.68} />
          </mesh>
          {[-0.42, 0.42].map((dx, idx) => (
            <group
              key={`door_${idx}`}
              position={[dx + (idx === 0 ? -doorSlide : doorSlide), -0.02, 0.068]}
            >
              <mesh>
                <planeGeometry args={[0.72, 2.3]} />
                <meshStandardMaterial
                  color="#95B8CC"
                  emissive="#FFF0D4"
                  emissiveIntensity={0.32}
                  transparent
                  opacity={0.72}
                  roughness={0.08}
                  metalness={0.2}
                />
              </mesh>
              <mesh position={[0, 0.08, 0.006]}>
                <planeGeometry args={[0.7, 0.045]} />
                <meshBasicMaterial color="#D32F2F" />
              </mesh>
              <mesh position={[0, 0.025, 0.006]}>
                <planeGeometry args={[0.7, 0.035]} />
                <meshBasicMaterial color="#FBC02D" />
              </mesh>
              <mesh position={[0, 0.56, 0.006]}>
                <planeGeometry args={[0.42, 0.2]} />
                <meshBasicMaterial map={doorStickerTex} />
              </mesh>
              <mesh position={[idx === 0 ? 0.24 : -0.24, -0.1, 0.04]}>
                <boxGeometry args={[0.045, 0.42, 0.05]} />
                <meshStandardMaterial color="#E6E9EE" roughness={0.25} metalness={0.65} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Welcome Mat */}
        <mesh position={[0, 0.015, 0.42]} receiveShadow>
          <boxGeometry args={[1.45, 0.025, 0.68]} />
          <meshStandardMaterial color="#2C3038" roughness={0.95} />
        </mesh>

        {/* ICONIC 3-STRIPE EXTERIOR AWNING CANOPY */}
        <group position={[0, 2.86, 0.42]}>
          <mesh geometry={awningGeom} castShadow receiveShadow>
            <meshStandardMaterial color="#F2EFE9" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.16, 0.495]}>
            <boxGeometry args={[7.16, 0.14, 0.03]} />
            <meshStandardMaterial color="#D32F2F" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.0, 0.495]}>
            <boxGeometry args={[7.16, 0.14, 0.03]} />
            <meshStandardMaterial color="#FBC02D" roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.16, 0.495]}>
            <boxGeometry args={[7.16, 0.14, 0.03]} />
            <meshStandardMaterial color="#1976D2" roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.29, 0.15]}>
            <boxGeometry args={[3.8, 0.03, 0.16]} />
            <meshStandardMaterial color="#FFF8EA" emissive="#FFE5B8" emissiveIntensity={0.95} />
          </mesh>
        </group>

        {/* TERRACE BENCH (Left) */}
        <group position={[-2.25, 0, 0.68]}>
          <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.15, 0.06, 0.38]} />
            <meshStandardMaterial color="#8D6E63" roughness={0.8} />
          </mesh>
          {[-0.45, 0.45].map((lx, idx) => (
            <mesh key={idx} position={[lx, 0.18, 0]} castShadow>
              <boxGeometry args={[0.08, 0.36, 0.32]} />
              <meshStandardMaterial color="#37474F" roughness={0.6} />
            </mesh>
          ))}
        </group>

        {/* POTTED SHRUB (Left-Center) */}
        <group position={[-1.32, 0, 0.58]}>
          <mesh geometry={planterGeom} position={[0, 0.22, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#B56E50" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.64, 0]} castShadow>
            <dodecahedronGeometry args={[0.34, 1]} />
            <meshStandardMaterial color="#57825B" roughness={0.85} />
          </mesh>
          <mesh position={[0.16, 0.76, 0.1]} castShadow>
            <dodecahedronGeometry args={[0.22, 1]} />
            <meshStandardMaterial color="#67966B" roughness={0.85} />
          </mesh>
        </group>

        {/* HERO PROP: STANDING "PARKIR GRATIS" SIGN BOARD (Zona Papan Parkir) */}
        {showFreeParkingSign && (
          <group position={[1.18, 0, 2.33]} rotation={[0, -0.14, 0]}>
            {/* Metal A-frame stand legs */}
            <mesh position={[-0.24, 0.46, 0]} castShadow>
              <boxGeometry args={[0.04, 0.92, 0.05]} />
              <meshStandardMaterial color="#1E293B" roughness={0.5} metalness={0.4} />
            </mesh>
            <mesh position={[0.24, 0.46, 0]} castShadow>
              <boxGeometry args={[0.04, 0.92, 0.05]} />
              <meshStandardMaterial color="#1E293B" roughness={0.5} metalness={0.4} />
            </mesh>
            <mesh position={[0, 0.03, 0]} castShadow>
              <boxGeometry args={[0.56, 0.05, 0.34]} />
              <meshStandardMaterial color="#334155" roughness={0.6} metalness={0.35} />
            </mesh>
            {/* Sign board housing */}
            <mesh geometry={signBoardGeom} position={[0, 0.72, 0]} scale={[1.08, 0.58, 0.85]} castShadow receiveShadow>
              <meshStandardMaterial color="#0F172A" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.72, 0.064]}>
              <planeGeometry args={[0.62, 0.48]} />
              <meshBasicMaterial map={freeParkingSignTex} />
            </mesh>
          </group>
        )}

        {/* Dual-Bin Trash Can (Red & Green) */}
        <group position={[2.38, 0, 0.65]}>
          <mesh geometry={trashBinGeom} position={[-0.22, 0.32, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#D32F2F" roughness={0.72} />
          </mesh>
          <mesh geometry={trashBinGeom} position={[0.22, 0.32, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#388E3C" roughness={0.72} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
