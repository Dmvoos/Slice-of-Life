import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type {
  ActorBeatState,
  ActorVariantId,
  CameraPresetId,
  LightingPresetId,
  SceneId,
} from '../engine/schema/timeline.schema';
import { KosanSet, KOSAN_CAMERAS, KOSAN_SLOTS } from '../engine/three/sets/Kosan';
import { KafeSet, KAFE_CAMERAS, KAFE_SLOTS } from '../engine/three/sets/Kafe';
import { WartegSet, WARTEG_CAMERAS, WARTEG_SLOTS } from '../engine/three/sets/Warteg';
import { CharacterRig } from '../engine/three/CharacterRig';
import { CharacterRimLights, LightingRig } from '../engine/three/LightingRig';
import { StudioEnv } from '../engine/three/StudioEnv';
import { StudioPostProcessing } from '../engine/three/StudioPostProcessing';
import type { CameraPresetConfig } from '../engine/three/sets/KasirMinimarket';

type CastMode = 'raka_desk' | 'raka_and_ibukos' | 'full_cast' | 'empty';
type ViewAspect = 'free' | 'vertical_9_16';

interface CameraTargetState {
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  rollRad: number;
  nonce: number;
}

interface LiveCameraReadout {
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
}

const KOSAN_CAMERA_LIST: { id: CameraPresetId; label: string; tag: string }[] = [
  { id: 'kosan_wide_establish', label: 'Wide Establish', tag: 'Role 1' },
  { id: 'kosan_hero_medium', label: 'Hero Medium', tag: 'Role 2' },
  { id: 'kosan_hero_closeup', label: 'Hero Close-Up', tag: 'Role 3' },
  { id: 'kosan_door_counterpart', label: 'Pintu / Ibu Kos', tag: 'Role 4' },
  { id: 'kosan_bed_pressure', label: 'Kasur & Jendela', tag: 'Role 5' },
  { id: 'kosan_fourth_wall_stare', label: '4th Wall Stare', tag: 'Role 6' },
  { id: 'kosan_hook_pullout', label: 'Crash Pull-Out', tag: 'Tech 1' },
  { id: 'kosan_desk_macro', label: 'Side-Low Macro', tag: 'Tech 2' },
  { id: 'kosan_dutch_panic', label: 'Dutch Panic', tag: 'Tech 3' },
  { id: 'kosan_low_angle_door', label: 'Low Angle Pintu', tag: 'Tech 4' },
  { id: 'kosan_fourth_wall_snap', label: '4th Wall Snap', tag: 'Tech 5' },
  { id: 'kosan_vertigo_panic', label: 'Vertigo Zoom', tag: 'Tech 6' },
  { id: 'kosan_vertical_tilt_reveal', label: 'Vertical Tilt Drop', tag: 'Tech 7' },
  { id: 'kosan_hero_orbit_smug', label: 'Orbit Parallax Hero', tag: 'Tech 8A' },
  { id: 'kosan_window_golden', label: 'Orbit Window Sore', tag: 'Tech 8B' },
  { id: 'kosan_ots_desk_screen', label: 'OTS Layar PC', tag: 'Tech 9' },
  { id: 'kosan_pov_desk_glance', label: 'POV Mata Raka', tag: 'Tech 10' },
];

const KAFE_CAMERA_LIST: { id: CameraPresetId; label: string; tag: string }[] = [
  { id: 'kafe_wide_establish', label: 'Wide Establish', tag: 'Kafe' },
  { id: 'kafe_hero_medium', label: 'Hero Medium', tag: 'Kafe' },
  { id: 'kafe_barista_reaction', label: 'Barista', tag: 'Kafe' },
  { id: 'kafe_prop_insert_macro', label: 'Macro Meja', tag: 'Kafe' },
];

const WARTEG_CAMERA_LIST: { id: CameraPresetId; label: string; tag: string }[] = [
  { id: 'warteg_wide_establish', label: 'Wide Establish', tag: 'Role 1' },
  { id: 'warteg_hero_medium', label: 'Hero Medium', tag: 'Role 2' },
  { id: 'warteg_hero_closeup', label: 'Hero Close-Up', tag: 'Role 3' },
  { id: 'warteg_ibu_reaction', label: 'Ibu Warteg', tag: 'Role 4' },
  { id: 'warteg_neighbor_reaction', label: 'Pelanggan Sebelah', tag: 'Role 5' },
  { id: 'warteg_fourth_wall_stare', label: '4th Wall Stare', tag: 'Role 6' },
  { id: 'warteg_cash_only_reveal', label: 'Cash Only Reveal', tag: 'Story' },
  { id: 'warteg_point_ots', label: 'Point Etalase OTS', tag: 'OTS' },
  { id: 'warteg_bench_two_shot', label: 'Bench Two-Shot', tag: '2-Char' },
  { id: 'warteg_table_money_reveal', label: 'Table & Money', tag: 'Macro' },
  { id: 'warteg_neighbor_plate_macro', label: 'Plate Macro', tag: 'Macro' },
  { id: 'warteg_ibu_skakmat_low', label: 'Ibu Skakmat Low', tag: 'Low' },
];

const MOOD_OPTIONS: { id: LightingPresetId; label: string; dot: string }[] = [
  { id: 'golden_hour_kosan', label: 'Golden Hour Sore', dot: '#FFAC54' },
  { id: 'night_kosan', label: 'Malam Begadang', dot: '#60A5FA' },
  { id: 'tense_dilemma', label: 'Dilema Tegang', dot: '#93C5FD' },
  { id: 'panic_peak', label: 'Panik Tanggal Tua', dot: '#FB7185' },
  { id: 'comedic_freeze', label: 'Comedic Freeze', dot: '#CBD5E1' },
];

function getPresetConfig(scene: SceneId, preset: CameraPresetId): CameraPresetConfig {
  if (scene === 'stage_kosan') {
    return KOSAN_CAMERAS[preset] ?? KOSAN_CAMERAS.kosan_wide_establish!;
  }
  if (scene === 'stage_kafe') {
    return KAFE_CAMERAS[preset] ?? KAFE_CAMERAS.kafe_wide_establish!;
  }
  return WARTEG_CAMERAS[preset] ?? WARTEG_CAMERAS.warteg_wide_establish!;
}

// ============================================================================
// SMOOTH ORBIT CONTROLS + PRESET GLIDE CAMERA RIG
// ============================================================================
interface OrbitCameraRigProps {
  targetState: CameraTargetState;
  onReadout: (r: LiveCameraReadout) => void;
}

const OrbitCameraRig: React.FC<OrbitCameraRigProps> = ({ targetState, onReadout }) => {
  const { camera, gl } = useThree();
  const controlsRef = useRef<OrbitControls | null>(null);
  const animatingRef = useRef(false);
  const desiredPosRef = useRef(new THREE.Vector3(...targetState.position));
  const desiredTargetRef = useRef(new THREE.Vector3(...targetState.lookAt));
  const desiredFovRef = useRef(targetState.fov);
  const lastReportRef = useRef(0);

  useEffect(() => {
    const controls = new OrbitControls(camera, gl.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.72;
    controls.zoomSpeed = 0.85;
    controls.panSpeed = 0.75;
    controls.minDistance = 0.55;
    controls.maxDistance = 8.4;
    controls.maxPolarAngle = Math.PI * 0.88;
    controls.target.set(...targetState.lookAt);
    camera.position.set(...targetState.position);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = targetState.fov;
      camera.updateProjectionMatrix();
    }
    controls.update();

    const stopAutoGlide = () => {
      animatingRef.current = false;
    };
    controls.addEventListener('start', stopAutoGlide);
    controlsRef.current = controls;

    return () => {
      controls.removeEventListener('start', stopAutoGlide);
      controls.dispose();
      controlsRef.current = null;
    };
  }, [camera, gl]);

  useEffect(() => {
    desiredPosRef.current.set(...targetState.position);
    desiredTargetRef.current.set(...targetState.lookAt);
    desiredFovRef.current = targetState.fov;
    animatingRef.current = true;
  }, [targetState]);

  useFrame((state, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (animatingRef.current) {
      const k = 1 - Math.exp(-7.5 * Math.min(0.05, delta));
      camera.position.lerp(desiredPosRef.current, k);
      controls.target.lerp(desiredTargetRef.current, k);
      if (camera instanceof THREE.PerspectiveCamera) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, desiredFovRef.current, k);
        camera.updateProjectionMatrix();
      }
      if (
        camera.position.distanceTo(desiredPosRef.current) < 0.006 &&
        controls.target.distanceTo(desiredTargetRef.current) < 0.006
      ) {
        animatingRef.current = false;
      }
    }

    controls.update();

    // Report camera readout ~6 times/sec for live coordinate scouting
    const now = state.clock.elapsedTime;
    if (now - lastReportRef.current > 0.16) {
      lastReportRef.current = now;
      const fov = camera instanceof THREE.PerspectiveCamera ? camera.fov : 40;
      onReadout({
        position: [
          Number(camera.position.x.toFixed(2)),
          Number(camera.position.y.toFixed(2)),
          Number(camera.position.z.toFixed(2)),
        ],
        lookAt: [
          Number(controls.target.x.toFixed(2)),
          Number(controls.target.y.toFixed(2)),
          Number(controls.target.z.toFixed(2)),
        ],
        fov: Number(fov.toFixed(1)),
      });
    }
  });

  return null;
};

// ============================================================================
// REAL-TIME 3D STAGE CONTENT
// ============================================================================
interface ViewerSceneContentProps {
  scene: SceneId;
  lighting: LightingPresetId;
  castMode: CastMode;
  doorOpen: boolean;
  isPlaying: boolean;
  enablePostFx: boolean;
  cameraTarget: CameraTargetState;
  onCameraReadout: (r: LiveCameraReadout) => void;
}

const ViewerSceneContent: React.FC<ViewerSceneContentProps> = ({
  scene,
  lighting,
  castMode,
  doorOpen,
  isPlaying,
  enablePostFx,
  cameraTarget,
  onCameraReadout,
}) => {
  const [frame, setFrame] = useState(18);
  const accRef = useRef(0);
  const fps = 30;
  const { camera } = useThree();

  useFrame((_, delta) => {
    if (!isPlaying) return;
    accRef.current += Math.min(0.05, delta);
    const step = 1 / fps;
    if (accRef.current >= step) {
      const steps = Math.floor(accRef.current / step);
      accRef.current -= steps * step;
      setFrame((f) => f + steps);
    }
  });

  const actors = useMemo(() => {
    if (castMode === 'empty') return [];

    if (scene === 'stage_kosan') {
      const list: {
        id: string;
        variant: ActorVariantId;
        pos: [number, number, number];
        rotY: number;
        state: ActorBeatState;
      }[] = [
        {
          id: 'hero',
          variant: 'hero_raka_v2',
          pos: KOSAN_SLOTS.slot_kosan_desk!.position,
          rotY: KOSAN_SLOTS.slot_kosan_desk!.rotationY,
          state: {
            pose: 'idle',
            posture: 'sitting',
            prop: 'none',
            leftProp: 'none',
            face: { eyes: 'neutral', brows: 'neutral', mouth: 'closed_neutral', fx: 'none' },
            lookAtCamera: false,
            visible: true,
          },
        },
      ];
      if (castMode === 'raka_and_ibukos' || castMode === 'full_cast') {
        list.push({
          id: 'ibu_kos',
          variant: 'figuran_ibu',
          pos: KOSAN_SLOTS.slot_kosan_door!.position,
          rotY: KOSAN_SLOTS.slot_kosan_door!.rotationY,
          state: {
            pose: 'tangan_di_pinggang',
            posture: 'standing',
            prop: 'none',
            leftProp: 'none',
            face: { eyes: 'squint_sus', brows: 'raised', mouth: 'closed_neutral', fx: 'none' },
            lookAtCamera: false,
            visible: true,
          },
        });
      }
      if (castMode === 'full_cast') {
        list.push(
          {
            id: 'teman_bed',
            variant: 'figuran_hoodie',
            pos: KOSAN_SLOTS.slot_kosan_bed!.position,
            rotY: KOSAN_SLOTS.slot_kosan_bed!.rotationY,
            state: {
              pose: 'lihat_hp_kaget',
              posture: 'sitting',
              prop: 'smartphone_loading',
              leftProp: 'none',
              face: { eyes: 'neutral', brows: 'neutral', mouth: 'closed_neutral', fx: 'none' },
              lookAtCamera: false,
              visible: true,
            },
          },
          {
            id: 'teman_center',
            variant: 'figuran_kemeja',
            pos: KOSAN_SLOTS.slot_kosan_center!.position,
            rotY: KOSAN_SLOTS.slot_kosan_center!.rotationY,
            state: {
              pose: 'idle',
              posture: 'standing',
              prop: 'none',
              leftProp: 'none',
              face: { eyes: 'neutral', brows: 'neutral', mouth: 'closed_neutral', fx: 'none' },
              lookAtCamera: false,
              visible: true,
            },
          },
        );
      }
      return list;
    }

    if (scene === 'stage_kafe') {
      return [
        {
          id: 'hero',
          variant: 'hero_raka_v2' as ActorVariantId,
          pos: KAFE_SLOTS.slot_kafe_hero!.position,
          rotY: KAFE_SLOTS.slot_kafe_hero!.rotationY,
          state: {
            pose: 'idle' as const,
            posture: 'standing' as const,
            prop: 'none' as const,
            leftProp: 'none' as const,
            face: { eyes: 'neutral' as const, brows: 'neutral' as const, mouth: 'closed_neutral' as const, fx: 'none' as const },
            lookAtCamera: false,
            visible: true,
          },
        },
        {
          id: 'barista',
          variant: 'barista_kafe' as ActorVariantId,
          pos: KAFE_SLOTS.slot_kafe_barista!.position,
          rotY: KAFE_SLOTS.slot_kafe_barista!.rotationY,
          state: {
            pose: 'idle' as const,
            posture: 'standing' as const,
            prop: 'none' as const,
            leftProp: 'none' as const,
            face: { eyes: 'neutral' as const, brows: 'neutral' as const, mouth: 'closed_neutral' as const, fx: 'none' as const },
            lookAtCamera: false,
            visible: true,
          },
        },
      ];
    }

    const wartegActors: {
      id: string;
      variant: ActorVariantId;
      pos: [number, number, number];
      rotY: number;
      state: ActorBeatState;
    }[] = [
      {
        id: 'hero',
        variant: 'hero_raka_v2',
        pos: WARTEG_SLOTS.slot_hero_sit!.position,
        rotY: WARTEG_SLOTS.slot_hero_sit!.rotationY,
        state: {
          pose: 'idle',
          posture: 'sitting',
          prop: 'none',
          leftProp: 'none',
          face: { eyes: 'neutral', brows: 'neutral', mouth: 'closed_neutral', fx: 'none' },
          lookAtCamera: false,
          visible: true,
        },
      },
    ];
    if (castMode === 'raka_and_ibukos' || castMode === 'full_cast') {
      wartegActors.push({
        id: 'ibu_warteg',
        variant: 'ibu_warteg',
        pos: WARTEG_SLOTS.slot_ibu_warteg!.position,
        rotY: WARTEG_SLOTS.slot_ibu_warteg!.rotationY,
        state: {
          pose: 'idle',
          posture: 'standing',
          prop: 'none',
          leftProp: 'none',
          face: { eyes: 'neutral', brows: 'neutral', mouth: 'closed_neutral', fx: 'none' },
          lookAtCamera: false,
          visible: true,
        },
      });
    }
    if (castMode === 'full_cast') {
      wartegActors.push({
        id: 'neighbor',
        variant: 'figuran_kemeja',
        pos: WARTEG_SLOTS.slot_neighbor_sit!.position,
        rotY: WARTEG_SLOTS.slot_neighbor_sit!.rotationY,
        state: {
          pose: 'idle',
          posture: 'sitting',
          prop: 'none',
          leftProp: 'none',
          face: { eyes: 'neutral', brows: 'neutral', mouth: 'closed_neutral', fx: 'none' },
          lookAtCamera: false,
          visible: true,
        },
      });
    }
    return wartegActors;
  }, [scene, castMode]);

  const effectiveLighting: LightingPresetId =
    scene === 'stage_kosan'
      ? lighting
      : scene === 'stage_kafe'
        ? lighting === 'golden_hour_kosan'
          ? 'warm_kafe'
          : lighting
        : lighting === 'golden_hour_kosan'
          ? 'warm_warteg'
          : lighting;

  const camPosTuple: [number, number, number] = [
    camera.position.x,
    camera.position.y,
    camera.position.z,
  ];

  return (
    <>
      <color
        attach="background"
        args={[effectiveLighting === 'night_kosan' ? '#0C1222' : '#1A1614']}
      />

      <OrbitCameraRig targetState={cameraTarget} onReadout={onCameraReadout} />

      <LightingRig
        preset={effectiveLighting}
        framesIntoBeat={24}
        frame={frame}
        fps={fps}
        scene={scene}
      />

      {/* Load zero-XHR procedural HDRI for stage_kosan & stage_warteg V2 on file:// */}
      {(scene === 'stage_kosan' || scene === 'stage_warteg') && (
        <StudioEnv scene={scene} lighting={effectiveLighting} />
      )}

      <CharacterRimLights
        actors={actors.map((a) => ({
          id: a.id,
          position: a.pos,
          isPrimary: a.id === 'hero',
        }))}
        cameraPosition={camPosTuple}
        scene={scene}
        preset={effectiveLighting}
      />

      {scene === 'stage_kosan' && (
        <KosanSet
          stageState={{ doorState: doorOpen ? 'open' : 'closed' }}
          lighting={effectiveLighting}
          framesIntoBeat={30}
          frame={frame}
          fps={fps}
        />
      )}
      {scene === 'stage_kafe' && (
        <KafeSet framesIntoBeat={30} frame={frame} fps={fps} />
      )}
      {scene === 'stage_warteg' && (
        <WartegSet
          lighting={effectiveLighting}
          framesIntoBeat={30}
          frame={frame}
          fps={fps}
        />
      )}

      {actors.map((a, idx) => (
        <CharacterRig
          key={`${scene}_${a.id}`}
          actorId={a.id}
          speaker={null}
          variant={a.variant}
          position={a.pos}
          rotationY={a.rotY}
          state={a.state}
          framesIntoBeat={30}
          beatDurationFrames={60}
          frame={frame}
          fps={fps}
          mouthOpenness={0}
          lipSync={false}
          cameraPosition={camPosTuple}
          actorSeed={idx + 1}
        />
      ))}

      {enablePostFx && (
        <StudioPostProcessing
          scene={scene}
          vignetteDarkness={effectiveLighting === 'night_kosan' ? 0.36 : 0.28}
        />
      )}
    </>
  );
};

// ============================================================================
// STUDIO INSPECTOR APP SHELL (Glassmorphism Controls + 9:16 Safe Zone Overlay)
// ============================================================================
const StageViewerApp: React.FC = () => {
  const [scene, setScene] = useState<SceneId>('stage_kosan');
  const [lighting, setLighting] = useState<LightingPresetId>('golden_hour_kosan');
  const [activeCam, setActiveCam] = useState<CameraPresetId>('kosan_wide_establish');
  const [castMode, setCastMode] = useState<CastMode>('raka_and_ibukos');
  const [doorOpen, setDoorOpen] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [enablePostFx, setEnablePostFx] = useState(true);
  const [aspect, setAspect] = useState<ViewAspect>('free');
  const [showSafeZone, setShowSafeZone] = useState(false);
  const [hudOpen, setHudOpen] = useState(true);
  const [copiedToast, setCopiedToast] = useState(false);

  const initialPreset = KOSAN_CAMERAS.kosan_wide_establish!;
  const [cameraTarget, setCameraTarget] = useState<CameraTargetState>({
    position: initialPreset.position,
    lookAt: initialPreset.lookAt,
    fov: initialPreset.fov,
    rollRad: initialPreset.rollRad ?? 0,
    nonce: 0,
  });
  const [readout, setReadout] = useState<LiveCameraReadout>({
    position: initialPreset.position,
    lookAt: initialPreset.lookAt,
    fov: initialPreset.fov,
  });

  const selectCamera = useCallback((targetScene: SceneId, presetId: CameraPresetId) => {
    const cfg = getPresetConfig(targetScene, presetId);
    setActiveCam(presetId);
    setCameraTarget((prev) => ({
      position: cfg.position,
      lookAt: cfg.lookAt,
      fov: cfg.fov,
      rollRad: cfg.rollRad ?? 0,
      nonce: prev.nonce + 1,
    }));
  }, []);

  const switchScene = useCallback(
    (nextScene: SceneId) => {
      setScene(nextScene);
      const defaultCam: CameraPresetId =
        nextScene === 'stage_kosan'
          ? 'kosan_wide_establish'
          : nextScene === 'stage_kafe'
            ? 'kafe_wide_establish'
            : 'warteg_wide_establish';
      selectCamera(nextScene, defaultCam);
    },
    [selectCamera],
  );

  // Keyboard shortcuts: H = toggle HUD, R = reset wide camera, Space = play/pause
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key.toLowerCase() === 'h') setHudOpen((v) => !v);
      if (e.key.toLowerCase() === 'r') {
        const def: CameraPresetId =
          scene === 'stage_kosan'
            ? 'kosan_wide_establish'
            : scene === 'stage_kafe'
              ? 'kafe_wide_establish'
              : 'warteg_wide_establish';
        selectCamera(scene, def);
      }
      if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [scene, selectCamera]);

  const copyCameraJson = () => {
    const payload = JSON.stringify(
      {
        position: readout.position,
        lookAt: readout.lookAt,
        fov: readout.fov,
      },
      null,
      2,
    );
    if (navigator.clipboard) {
      navigator.clipboard.writeText(payload).catch(() => {});
    }
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 1600);
  };

  const cameraButtons =
    scene === 'stage_kosan'
      ? KOSAN_CAMERA_LIST
      : scene === 'stage_kafe'
        ? KAFE_CAMERA_LIST
        : WARTEG_CAMERA_LIST;

  return (
    <div className="viewer-root">
      {/* 3D VIEWPORT CONTAINER (Fullscreen or Centered 9:16 Vertical Monitor) */}
      <div className={`stage-viewport ${aspect === 'vertical_9_16' ? 'vertical-frame' : ''}`}>
        <Canvas
          shadows="soft"
          dpr={[1, 2]}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 0.96,
          }}
          camera={{ position: initialPreset.position, fov: initialPreset.fov, near: 0.08, far: 45 }}
        >
          <ViewerSceneContent
            scene={scene}
            lighting={lighting}
            castMode={castMode}
            doorOpen={doorOpen}
            isPlaying={isPlaying}
            enablePostFx={enablePostFx}
            cameraTarget={cameraTarget}
            onCameraReadout={setReadout}
          />
        </Canvas>

        {/* OPTIONAL 9:16 TIKTOK / SHORTS SAFE ZONE OVERLAY */}
        {showSafeZone && (
          <div className="safezone-overlay">
            <div className="sz-top">
              <span>TOP 14% RESERVED (Hook Banner &gt;= 270px)</span>
            </div>
            <div className="sz-subtitle">
              <span>SUBTITLE SAFE ZONE (60–68% Height)</span>
            </div>
            <div className="sz-bottom">
              <span>BOTTOM 30% PLATFORM UI (Caption / Audio / Buttons)</span>
            </div>
            <div className="sz-right-bar">UI</div>
          </div>
        )}
      </div>

      {/* TOP-LEFT COMPACT HEADER BADGE */}
      <div className="top-badge">
        <div className="badge-title">
          <span className="pulse-dot" />
          <strong>SLICE OF LIFE 3D</strong>
          <span className="badge-pill">STAGE LAB • LOCAL</span>
        </div>
        <div className="badge-sub">
          Drag: Orbit 360° • Scroll: Zoom • Right-Drag: Pan • <code>H</code> HUD • <code>R</code> Reset
        </div>
      </div>

      {/* HUD COLLAPSE BUTTON */}
      <button
        type="button"
        className="hud-toggle-btn"
        onClick={() => setHudOpen((v) => !v)}
      >
        {hudOpen ? 'Sembunyikan Panel [H]' : 'Buka Panel Inspeksi [H]'}
      </button>

      {/* RIGHT STUDIO INSPECTOR PANEL */}
      {hudOpen && (
        <aside className="inspector-panel">
          {/* STAGE SELECTOR */}
          <section className="panel-section">
            <div className="section-label">PANGGUNG (COMPARE QUALITY)</div>
            <div className="btn-row">
              {(
                [
                  ['stage_kosan', 'Kosan V2 ★'],
                  ['stage_warteg', 'Warteg V2 ★'],
                  ['stage_kafe', 'Kafe (Lama)'],
                ] as [SceneId, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`chip-btn ${scene === id ? 'active' : ''}`}
                  onClick={() => switchScene(id)}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>

          {/* LIGHTING / MOOD PRESETS */}
          <section className="panel-section">
            <div className="section-label">MOOD & PENCAHAYAAN</div>
            <div className="mood-grid">
              {MOOD_OPTIONS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`mood-btn ${lighting === m.id ? 'active' : ''}`}
                  onClick={() => setLighting(m.id)}
                >
                  <span className="mood-dot" style={{ background: m.dot }} />
                  {m.label}
                </button>
              ))}
            </div>
          </section>

          {/* 12 CAMERA PRESETS */}
          <section className="panel-section">
            <div className="section-label">KAMERA PRESET ({cameraButtons.length} SUDUT)</div>
            <div className="cam-grid">
              {cameraButtons.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`cam-btn ${activeCam === c.id ? 'active' : ''}`}
                  onClick={() => selectCamera(scene, c.id)}
                >
                  <span className="cam-name">{c.label}</span>
                  <span className="cam-tag">{c.tag}</span>
                </button>
              ))}
            </div>
          </section>

          {/* CAST & SCENE PROPS */}
          <section className="panel-section">
            <div className="section-label">KARAKTER & INTERAKSI</div>
            <div className="btn-row wrap">
              {(
                [
                  ['raka_desk', 'Raka Meja'],
                  ['raka_and_ibukos', 'Raka + Ibu Kos'],
                  ['full_cast', 'Full 4 Slot'],
                  ['empty', 'Kosong (Stage Only)'],
                ] as [CastMode, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  className={`chip-btn ${castMode === id ? 'active' : ''}`}
                  onClick={() => setCastMode(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="toggle-grid">
              <button
                type="button"
                className={`toggle-btn ${doorOpen ? 'on' : ''}`}
                onClick={() => setDoorOpen((v) => !v)}
              >
                Pintu 07: {doorOpen ? 'Terbuka' : 'Tertutup'}
              </button>
              <button
                type="button"
                className={`toggle-btn ${isPlaying ? 'on' : ''}`}
                onClick={() => setIsPlaying((v) => !v)}
              >
                Animasi: {isPlaying ? 'Live ▶' : 'Pause ⏸'}
              </button>
              <button
                type="button"
                className={`toggle-btn ${enablePostFx ? 'on' : ''}`}
                onClick={() => setEnablePostFx((v) => !v)}
              >
                Studio FX (N8AO/Bloom): {enablePostFx ? 'ON' : 'OFF'}
              </button>
              <button
                type="button"
                className={`toggle-btn ${aspect === 'vertical_9_16' ? 'on' : ''}`}
                onClick={() =>
                  setAspect((v) => (v === 'free' ? 'vertical_9_16' : 'free'))
                }
              >
                Frame: {aspect === 'vertical_9_16' ? '9:16 Shorts' : 'Fullscreen'}
              </button>
              <button
                type="button"
                className={`toggle-btn ${showSafeZone ? 'on' : ''}`}
                onClick={() => setShowSafeZone((v) => !v)}
              >
                Safe Zone UI: {showSafeZone ? 'ON' : 'OFF'}
              </button>
            </div>
          </section>

          {/* LIVE CAMERA SCOUT COORDINATES */}
          <section className="panel-section">
            <div className="section-label">LIVE CAMERA SCOUT</div>
            <div className="readout-box">
              <div>
                <span>POS</span> [{readout.position.join(', ')}]
              </div>
              <div>
                <span>TGT</span> [{readout.lookAt.join(', ')}]
              </div>
              <div>
                <span>FOV</span> {readout.fov}°
              </div>
            </div>
            <button type="button" className="copy-btn" onClick={copyCameraJson}>
              {copiedToast ? '✓ Tersalin ke Clipboard!' : 'Copy Camera JSON'}
            </button>
          </section>
        </aside>
      )}
    </div>
  );
};

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(<StageViewerApp />);
}
