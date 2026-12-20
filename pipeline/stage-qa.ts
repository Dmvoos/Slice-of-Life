import * as fs from 'node:fs';
import * as path from 'node:path';
import { execFileSync } from 'node:child_process';
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
import {
  CameraRoleIdSchema,
  SceneIdSchema,
  type ActorBeatState,
  type ActorVariantId,
  type CameraPresetId,
  type CameraRoleId,
  type LightingPresetId,
  type SceneId,
  type Timeline,
  type TimelineBeat,
} from '../engine/schema/timeline.schema';
import { getStageManifest } from '../engine/three/sets/stageManifest';
import { printQaReport, validateTimelineObject } from './validate';
import { ROOT, PUBLIC_DIR } from './paths';

const DUMMY_VARIANTS: ActorVariantId[] = [
  'hero_raka_v2',
  'kasir_rompi',
  'figuran_hoodie',
  'figuran_ibu',
  'tukang_parkir',
];

function resolveStudioDummyVariant(sceneId: SceneId, slotId: string, idx: number): ActorVariantId {
  if (sceneId === 'stage_warteg') {
    if (slotId === 'slot_hero_sit') return 'hero_raka_v2';
    if (slotId === 'slot_neighbor_sit') return 'figuran_kemeja';
    if (slotId === 'slot_ibu_warteg') return 'ibu_warteg';
  }
  if (sceneId === 'stage_kafe') {
    if (slotId === 'slot_kafe_hero') return 'hero_raka_v2';
    if (slotId === 'slot_kafe_barista') return 'barista_kafe';
    if (slotId === 'slot_kafe_antrean') return 'figuran_hoodie';
    if (slotId === 'slot_kafe_antrean_2') return 'figuran_kemeja';
    if (slotId === 'slot_kafe_antrean_3') return 'figuran_ibu';
  }
  if (sceneId === 'stage_kosan') {
    if (slotId === 'slot_kosan_desk') return 'hero_raka_v2';
    if (slotId === 'slot_kosan_door') return 'figuran_ibu';
    if (slotId === 'slot_kosan_bed') return 'figuran_hoodie';
    if (slotId === 'slot_kosan_center') return 'figuran_kemeja';
  }
  if (sceneId === 'barbershop') {
    if (slotId === 'kursi_barber') return 'hero_raka_v2';
    if (slotId === 'samping_kursi_barber') return 'tukang_cukur';
    if (slotId === 'sofa_tunggu_barber') return 'figuran_hoodie';
    if (slotId === 'sofa_tunggu_barber_2') return 'figuran_kemeja';
    if (slotId === 'pintu_barber') return 'figuran_ibu';
  }
  return DUMMY_VARIANTS[idx % DUMMY_VARIANTS.length];
}

function lintStageManifestIntegrity(sceneId: SceneId): string[] {
  const manifest = getStageManifest(sceneId);
  const errs: string[] = [];
  if (manifest.zones.length === 0) {
    errs.push(`[Stage QA] "${sceneId}" defines 0 zones.`);
  }
  for (const slot of manifest.character_slots) {
    const zone = manifest.zones.find((z) => z.id === slot.zone_id);
    if (!zone) {
      errs.push(`[Stage QA] Slot "${slot.slot_id}" references missing zone "${slot.zone_id}".`);
    }
  }
  for (const [role, cam] of Object.entries(manifest.camera_roles)) {
    if (!cam.occluder_free) {
      errs.push(`[Stage QA] Camera role "${role}" is not marked occluder_free.`);
    }
    if (cam.safe_headroom_px < 270) {
      errs.push(`[Stage QA] Camera role "${role}" safe_headroom_px=${cam.safe_headroom_px} < 270.`);
    }
    if (cam.uses_camera_shake) {
      errs.push(`[Stage QA] Camera role "${role}" uses banned camera shake.`);
    }
  }
  for (const anchor of manifest.prop_anchors) {
    if (anchor.tier === 'hero' && anchor.surface_height_y <= 0 && anchor.surface_slot) {
      errs.push(`[Stage QA] Hero prop anchor "${anchor.anchor_id}" has invalid surface_height_y=${anchor.surface_height_y}.`);
    }
  }
  return errs;
}

const KAFE_EXTRA_QA_CAMERAS: { preset: CameraPresetId; label: string }[] = [
  { preset: 'kafe_ots_barista_to_raka', label: '1. ots_barista_to_raka' },
  { preset: 'kafe_prop_insert_macro', label: '2. prop_insert_macro' },
  { preset: 'kafe_dutch_panic', label: '3. dutch_panic (roll 7deg)' },
  { preset: 'kafe_low_angle_menu_shock', label: '4. low_angle_menu_shock' },
  { preset: 'kafe_queue_compress', label: '5. queue_compress (24deg)' },
  { preset: 'kafe_top_down_counter', label: '6. top_down_counter' },
  { preset: 'kafe_fourth_wall_snap', label: '7. fourth_wall_snap (32->26)' },
];

const KOSAN_EXTRA_QA_CAMERAS: { preset: CameraPresetId; label: string; sampleOffsetSec?: number }[] = [
  { preset: 'kosan_hook_pullout', label: 'T1. hook_pullout (shock_recoil)', sampleOffsetSec: 0.34 },
  { preset: 'kosan_desk_macro', label: 'T2. desk_macro (24deg)', sampleOffsetSec: 0.36 },
  { preset: 'kosan_dutch_panic', label: 'T3. dutch_panic (jaw_drop+gloom)', sampleOffsetSec: 0.36 },
  { preset: 'kosan_low_angle_door', label: 'T4. low_angle_door (Ibu smug)', sampleOffsetSec: 0.36 },
  { preset: 'kosan_fourth_wall_snap', label: 'T5. 4th_wall (blank_void+gloom)', sampleOffsetSec: 0.44 },
  { preset: 'kosan_vertigo_panic', label: 'T6. vertigo (grit_teeth+anger)', sampleOffsetSec: 0.36 },
  { preset: 'kosan_vertical_tilt_reveal', label: 'T7. vertical_tilt_reveal', sampleOffsetSec: 0.38 },
  { preset: 'kosan_hero_orbit_smug', label: 'T8A. orbit (sparkle_hope+smug)', sampleOffsetSec: 0.36 },
  { preset: 'kosan_window_golden', label: 'T8B. window_golden (-11deg)', sampleOffsetSec: 0.36 },
  { preset: 'kosan_two_shot_door', label: 'V5A. two_shot_door (Raka+Ibu)', sampleOffsetSec: 0.36 },
  { preset: 'kosan_two_shot_desk_friend', label: 'V5B. two_shot_friend (2-char)', sampleOffsetSec: 0.36 },
  { preset: 'kosan_ots_hero_to_door', label: 'V5C. ots_hero_to_door', sampleOffsetSec: 0.36 },
  { preset: 'kosan_ots_door_to_hero', label: 'V5D. ots_door_to_hero (plead)', sampleOffsetSec: 0.36 },
  { preset: 'kosan_door_counterpart_tight', label: 'V5E. door_tight (Ibu skakmat)', sampleOffsetSec: 0.36 },
];

const BARBERSHOP_EXTRA_QA_CAMERAS: { preset: CameraPresetId; label: string; sampleOffsetSec?: number }[] = [
  { preset: 'barber_two_shot_chair', label: 'B1. two_shot_chair (2-char)', sampleOffsetSec: 0.38 },
  { preset: 'barber_hook_pullout', label: 'B2. hook_pullout (21->33)', sampleOffsetSec: 0.36 },
  { preset: 'barber_trolley_macro', label: 'B3. trolley_macro (tools)', sampleOffsetSec: 0.38 },
  { preset: 'barber_hero_panic_dutch', label: 'B4. hero_panic_dutch', sampleOffsetSec: 0.38 },
  { preset: 'barber_barber_skakmat_low', label: 'B5. barber_skakmat_low', sampleOffsetSec: 0.38 },
  { preset: 'barber_fourth_wall_snap', label: 'B6. fourth_wall_snap', sampleOffsetSec: 0.44 },
  { preset: 'barber_vertigo_panic', label: 'B7. vertigo_panic', sampleOffsetSec: 0.38 },
  { preset: 'barber_hair_tilt_reveal', label: 'B8. hair_tilt_reveal', sampleOffsetSec: 0.42 },
  { preset: 'barber_hero_orbit_smug', label: 'B9. hero_orbit_smug', sampleOffsetSec: 0.38 },
  { preset: 'barber_pricelist_shock', label: 'B10. pricelist_shock', sampleOffsetSec: 0.38 },
  { preset: 'barber_catalog_reveal', label: 'B11. catalog_reveal', sampleOffsetSec: 0.38 },
  { preset: 'barber_ots_barber_to_hero', label: 'B12. ots_barber_to_hero', sampleOffsetSec: 0.38 },
];

const WARTEG_EXTRA_QA_CAMERAS: { preset: CameraPresetId; label: string; sampleOffsetSec?: number }[] = [
  { preset: 'warteg_cash_only_reveal', label: 'W1. cash_only_reveal', sampleOffsetSec: 0.38 },
  { preset: 'warteg_point_ots', label: 'W2. point_ots (etalase)', sampleOffsetSec: 0.38 },
  { preset: 'warteg_hero_panic_dutch', label: 'W3. hero_panic_dutch', sampleOffsetSec: 0.38 },
  { preset: 'warteg_ibu_skakmat_low', label: 'W4. ibu_skakmat_low', sampleOffsetSec: 0.38 },
  { preset: 'warteg_table_money_reveal', label: 'W5. table_money_reveal', sampleOffsetSec: 0.38 },
  { preset: 'warteg_hero_defeat_high', label: 'W6. hero_defeat_high', sampleOffsetSec: 0.38 },
  { preset: 'warteg_hook_pullout', label: 'W7. hook_pullout', sampleOffsetSec: 0.36 },
  { preset: 'warteg_hero_orbit_smug', label: 'W8. hero_orbit_smug', sampleOffsetSec: 0.38 },
  { preset: 'warteg_vertigo_panic', label: 'W9. vertigo_panic', sampleOffsetSec: 0.38 },
  { preset: 'warteg_bench_two_shot', label: 'W10. bench_two_shot', sampleOffsetSec: 0.38 },
  { preset: 'warteg_neighbor_plate_macro', label: 'W11. neighbor_plate_macro', sampleOffsetSec: 0.38 },
  { preset: 'warteg_fourth_wall_snap', label: 'W12. fourth_wall_snap', sampleOffsetSec: 0.44 },
];

function buildStudioVerificationTimeline(sceneId: SceneId): Timeline {
  const manifest = getStageManifest(sceneId);
  const roles = CameraRoleIdSchema.options;
  const moodKeys = Object.keys(manifest.mood_presets) as LightingPresetId[];
  const defaultMood: LightingPresetId =
    moodKeys[0] ?? (sceneId === 'luar_minimarket' ? 'outdoor_parking' : 'bright_minimarket');

  const actors = manifest.character_slots.map((slot, idx) => ({
    id: idx === 0 ? 'hero' : `dummy_${idx + 1}`,
    name: `Dummy (${slot.slot_id})`,
    variant: resolveStudioDummyVariant(sceneId, slot.slot_id, idx),
    slot: slot.slot_id,
    ...(sceneId === 'barbershop' && idx === 0
      ? { accessories: ['barber_cape' as const] }
      : {}),
  }));

  const buildBaseActorStates = (): Record<string, ActorBeatState> => {
    const map: Record<string, ActorBeatState> = {};
    manifest.character_slots.forEach((slot, idx) => {
      const id = idx === 0 ? 'hero' : `dummy_${idx + 1}`;
      map[id] = {
        pose: 'idle',
        posture: slot.default_posture,
        prop: 'none',
        leftProp: 'none',
        face: { eyes: 'neutral', brows: 'neutral', mouth: 'closed_neutral', fx: 'none' },
        lookAtCamera: false,
        visible: true,
      };
    });
    return map;
  };

  const beats: TimelineBeat[] = roles.map((role: CameraRoleId, idx) => {
    const camSpec = manifest.camera_roles[role];
    const actorStates = buildBaseActorStates();
    const isWarteg = sceneId === 'stage_warteg';
    const isTension = role === 'hero_closeup_tension';
    const isFourthWall = role === 'twist_reveal';

    if (isWarteg && actorStates.hero) {
      if (role === 'hero_medium') {
        actorStates.hero.pose = 'pegang_dompet';
        actorStates.hero.prop = 'dompet';
      } else if (isTension) {
        actorStates.hero.pose = 'dilema_tegang';
        actorStates.hero.acting = 'micro_tremble';
        actorStates.hero.face = {
          eyes: 'panic_wide',
          brows: 'worried',
          mouth: 'wavy_panic',
          fx: 'sweat_drop',
        };
      } else if (isFourthWall) {
        actorStates.hero.acting = 'fourth_wall_stare';
        actorStates.hero.lookAtCamera = true;
        actorStates.hero.face = {
          eyes: 'deadpan',
          brows: 'flat',
          mouth: 'flat_line',
          fx: 'none',
        };
      }
    } else if (isFourthWall && actorStates.hero) {
      actorStates.hero.acting = 'fourth_wall_stare';
      actorStates.hero.lookAtCamera = true;
      actorStates.hero.face = {
        eyes: 'deadpan',
        brows: 'flat',
        mouth: 'flat_line',
        fx: 'none',
      };
    }

    if (sceneId === 'barbershop') {
      if (actorStates.dummy_2) {
        actorStates.dummy_2.pose = 'pegang_clipper_cukur';
        actorStates.dummy_2.prop = 'hair_clipper';
        actorStates.dummy_2.acting = 'smug_lean';
        actorStates.dummy_2.face = {
          eyes: 'deadpan',
          brows: 'smug_arch',
          mouth: 'smirk_pede',
          fx: 'none',
        };
      }
      if (actorStates.dummy_3) {
        actorStates.dummy_3.pose = 'cek_jam_tangan';
        actorStates.dummy_3.face = { eyes: 'squint_sharp', brows: 'flat', mouth: 'flat_line', fx: 'none' };
      }
      if (actorStates.dummy_4) {
        actorStates.dummy_4.face = { eyes: 'side_eye_left', brows: 'skeptic_right', mouth: 'closed_neutral', fx: 'none' };
      }
      if (actorStates.dummy_5) {
        actorStates.dummy_5.visible = role === 'establishing_wide';
      }
      if (isTension && actorStates.hero) {
        actorStates.hero.acting = 'shock_recoil';
        actorStates.hero.face = {
          eyes: 'panic_wide',
          brows: 'worried',
          mouth: 'jaw_drop',
          fx: 'sweat_drop',
        };
      }
    }

    if (sceneId === 'stage_kafe' && role === 'pressure_group') {
      if (actorStates.dummy_3) {
        actorStates.dummy_3.pose = 'cek_jam_tangan';
        actorStates.dummy_3.face = { eyes: 'squint_sus', brows: 'angry', mouth: 'flat_line', fx: 'none' };
      }
      if (actorStates.dummy_4) {
        actorStates.dummy_4.pose = 'idle_tunggu';
        actorStates.dummy_4.face = { eyes: 'side_eye_left', brows: 'angry', mouth: 'flat_line', fx: 'none' };
      }
      if (actorStates.dummy_5) {
        actorStates.dummy_5.pose = 'idle_tunggu';
        actorStates.dummy_5.face = { eyes: 'squint_sus', brows: 'worried', mouth: 'flat_line', fx: 'none' };
      }
    }

    return {
      id: `studio_${role}`,
      scene: sceneId,
      startSec: idx * 1.25,
      durationSec: 1.25,
      postPauseSec: 0,
      speaker: null,
      ...(isWarteg && isTension ? { deliveryType: 'raka_inner' as const } : {}),
      lipSync: false,
      audioEffect: isWarteg && isTension ? 'inner_monologue' : 'none',
      audioFile: null,
      subtitle: `[${sceneId}] role: ${role}`,
      lighting: defaultMood,
      camera: camSpec.preset,
      stageState: {
        donationJar: true,
        parkingSignVisible: true,
        doorState: 'open',
        ...(isWarteg
          ? {
              cashOnlySign: true,
              surfaceProps: [
                { slot: 'table_hero_plate', prop: 'piring_nasi_lauk' },
                { slot: 'table_hero_drink', prop: 'es_teh_manis' },
                { slot: 'table_hero_cash', prop: 'uang_15000' },
                { slot: 'table_center_kerupuk', prop: 'toples_kerupuk' },
                { slot: 'table_neighbor_plate', prop: 'piring_nasi_lauk' },
                { slot: 'table_neighbor_drink', prop: 'es_teh_manis' },
              ],
            }
          : sceneId === 'stage_kafe'
            ? {
                surfaceProps: [
                  { slot: 'kafe_counter_left', prop: 'cup_kopi_regular' },
                  { slot: 'kafe_counter_center', prop: 'cup_kopi_large' },
                  { slot: 'kafe_counter_right', prop: 'mesin_edc' },
                  { slot: 'kafe_counter_far_right', prop: 'papan_promo_kafe' },
                ],
              }
            : sceneId === 'stage_kosan'
              ? {
                  doorState: 'open' as const,
                  surfaceProps: [
                    { slot: 'kosan_desk_left', prop: 'mug_kopi_kos' },
                    { slot: 'kosan_desk_right', prop: 'cup_mie_instan' },
                    { slot: 'kosan_desk_far_right', prop: 'kertas_tagihan_kos' },
                    { slot: 'kosan_nightstand', prop: 'smartphone_loading' },
                  ],
                }
              : sceneId === 'barbershop'
                ? {
                    doorState: 'closed' as const,
                    surfaceProps: [
                      { slot: 'barber_trolley_left', prop: 'spray_bottle' },
                      { slot: 'barber_trolley_center', prop: 'hair_clipper' },
                      { slot: 'barber_trolley_right', prop: 'barber_comb' },
                      { slot: 'barber_console_center', prop: 'hand_mirror' },
                    ],
                  }
                : {}),
      },
      actorStates,
      uiOverlay: { type: 'none' },
      hookBanner: idx === 0 ? `STUDIO QA: ${manifest.alias.toUpperCase()}` : undefined,
      sfx: [],
    };
  });

  return {
    episodeId: `studio-qa-${sceneId}`,
    title: `Studio QA: ${manifest.label}`,
    deliveryMode: 'inner_monologue_4th_wall',
    clipType: 'test_clip',
    fps: 30,
    width: 1080,
    height: 1920,
    scene: sceneId,
    bgm: { track: 'none', volume: 0 },
    actors,
    beats,
  };
}

export async function renderStageQaSheet(sceneId: SceneId): Promise<string> {
  const manifestErrors = lintStageManifestIntegrity(sceneId);
  const timeline = buildStudioVerificationTimeline(sceneId);
  const qaReport = validateTimelineObject(timeline);
  printQaReport(`studio-qa-${sceneId}`, qaReport);
  if (manifestErrors.length > 0 || !qaReport.ok) {
    for (const e of manifestErrors) console.error(e);
    throw new Error(
      `Stage QA Automated Linter FAILED with ${manifestErrors.length + qaReport.errors.length} error(s).`,
    );
  }
  console.log(`[Stage QA Linter] "${sceneId}" passed ALL Automated QA checks (0 errors).`);

  const manifest = getStageManifest(sceneId);
  const roles = CameraRoleIdSchema.options;

  const outDir = path.join(ROOT, 'stage_manifests');
  fs.mkdirSync(outDir, { recursive: true });
  const tilesDir = path.join(outDir, `_tiles_${sceneId}`);
  fs.rmSync(tilesDir, { recursive: true, force: true });
  fs.mkdirSync(tilesDir, { recursive: true });

  console.log(`[Stage QA] Rendering ${roles.length} camera_roles for "${sceneId}" with dummy actors...`);
  const serveUrl = await bundle({
    entryPoint: path.join(ROOT, 'engine', 'index.ts'),
    publicDir: PUBLIC_DIR,
  });

  const browser = await openBrowser('chrome', {
    chromiumOptions: { gl: 'angle' },
  });

  const outSheet = path.join(outDir, `${sceneId}_studio_qa.png`);
  try {
    const composition = await selectComposition({
      serveUrl,
      id: 'SliceOfLifeEpisode',
      inputProps: { timeline },
      puppeteerInstance: browser,
    });

    for (let i = 0; i < roles.length; i++) {
      const role = roles[i];
      const camSpec = manifest.camera_roles[role];
      const beat = timeline.beats[i];
      const sampleOffsetSec = role === 'twist_reveal' ? 0.92 : 0.62;
      const frame = Math.min(
        composition.durationInFrames - 1,
        Math.max(1, Math.round((beat.startSec + sampleOffsetSec) * 30)),
      );
      const rawPath = path.join(tilesDir, `raw_${i}.png`);
      const labeledPath = path.join(tilesDir, `tile_${i}.png`);

      await renderStill({
        composition,
        serveUrl,
        output: rawPath,
        frame,
        inputProps: { timeline },
        puppeteerInstance: browser,
        scale: 0.35,
        chromiumOptions: { gl: 'angle' },
        overwrite: true,
      });

      const label = `${role} (${camSpec.preset})`.replace(/[:|'"\\]/g, ' ');
      execFileSync(
        'ffmpeg',
        [
          '-y',
          '-i',
          rawPath,
          '-vf',
          `drawtext=fontfile='C\\:/Windows/Fonts/arial.ttf':text='${label}':x=10:y=10:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.72:boxborderw=5`,
          labeledPath,
        ],
        { stdio: 'ignore' },
      );
    }

    const cols = 3;
    const tileW = 378;
    const tileH = 672;
    const pad = 8;
    const inputArgs: string[] = [];
    const layoutParts: string[] = [];
    for (let i = 0; i < roles.length; i++) {
      inputArgs.push('-i', path.join(tilesDir, `tile_${i}.png`));
      const col = i % cols;
      const row = Math.floor(i / cols);
      layoutParts.push(`${col * (tileW + pad)}_${row * (tileH + pad)}`);
    }

    execFileSync(
      'ffmpeg',
      [
        '-y',
        ...inputArgs,
        '-filter_complex',
        `${roles.map((_, i) => `[${i}:v]`).join('')}xstack=inputs=${roles.length}:layout=${layoutParts.join('|')}:fill=0x141820[out]`,
        '-map',
        '[out]',
        '-frames:v',
        '1',
        outSheet,
      ],
      { stdio: 'ignore' },
    );

    console.log(`[Stage QA] Saved studio contact sheet: ${outSheet} (6 camera_roles, 3x2 grid).`);

    if (sceneId === 'stage_kafe') {
      const p1Tiles = roles.map((_, i) => path.join(tilesDir, `tile_${i}.png`));
      const extraBeats: TimelineBeat[] = KAFE_EXTRA_QA_CAMERAS.map((item, idx) => {
        const actorStates: Record<string, ActorBeatState> = {};
        manifest.character_slots.forEach((slot, sIdx) => {
          const id = sIdx === 0 ? 'hero' : `dummy_${sIdx + 1}`;
          actorStates[id] = {
            pose: 'idle',
            posture: slot.default_posture,
            prop: 'none',
            leftProp: 'none',
            face: { eyes: 'neutral', brows: 'neutral', mouth: 'closed_neutral', fx: 'none' },
            lookAtCamera: false,
            visible: true,
          };
        });
        if (item.preset === 'kafe_dutch_panic' && actorStates.hero) {
          actorStates.hero.pose = 'dilema_tegang';
          actorStates.hero.acting = 'micro_tremble';
          actorStates.hero.face = {
            eyes: 'shocked_dots',
            brows: 'worried',
            mouth: 'wavy_panic',
            fx: 'sweat_drop',
          };
        }
        if (item.preset === 'kafe_fourth_wall_snap' && actorStates.hero) {
          actorStates.hero.acting = 'fourth_wall_stare';
          actorStates.hero.lookAtCamera = true;
          actorStates.hero.face = {
            eyes: 'deadpan',
            brows: 'flat',
            mouth: 'flat_line',
            fx: 'none',
          };
        }
        if (item.preset === 'kafe_queue_compress') {
          if (actorStates.dummy_3) {
            actorStates.dummy_3.pose = 'cek_jam_tangan';
            actorStates.dummy_3.face = {
              eyes: 'squint_sus',
              brows: 'angry',
              mouth: 'flat_line',
              fx: 'none',
            };
          }
          if (actorStates.dummy_4) {
            actorStates.dummy_4.pose = 'idle_tunggu';
            actorStates.dummy_4.face = {
              eyes: 'side_eye_left',
              brows: 'angry',
              mouth: 'flat_line',
              fx: 'none',
            };
          }
          if (actorStates.dummy_5) {
            actorStates.dummy_5.pose = 'idle_tunggu';
            actorStates.dummy_5.face = {
              eyes: 'squint_sus',
              brows: 'worried',
              mouth: 'flat_line',
              fx: 'none',
            };
          }
        }
        return {
          id: `extra_${item.preset}`,
          scene: sceneId,
          startSec: idx * 1.0,
          durationSec: 1.0,
          postPauseSec: 0,
          speaker: null,
          lipSync: false,
          audioEffect: 'none',
          audioFile: null,
          subtitle: `[kafe] ${item.preset}`,
          lighting: timeline.beats[0]?.lighting ?? 'warm_kafe',
          camera: item.preset,
          stageState: {
            surfaceProps: [
              { slot: 'kafe_counter_left', prop: 'cup_kopi_regular' },
              { slot: 'kafe_counter_center', prop: 'cup_kopi_large' },
              { slot: 'kafe_counter_right', prop: 'mesin_edc' },
              { slot: 'kafe_counter_far_right', prop: 'papan_promo_kafe' },
            ],
          },
          actorStates,
          uiOverlay: { type: 'none' },
          sfx: [],
        };
      });

      const extraTimeline: Timeline = {
        ...timeline,
        episodeId: `studio-qa-${sceneId}-p2`,
        beats: extraBeats,
      };
      const extraQaReport = validateTimelineObject(extraTimeline);
      printQaReport(`studio-qa-${sceneId}-p2`, extraQaReport);
      if (!extraQaReport.ok) {
        throw new Error(`Stage QA Extra Cameras Automated Linter FAILED with ${extraQaReport.errors.length} error(s).`);
      }
      const extraComp = await selectComposition({
        serveUrl,
        id: 'SliceOfLifeEpisode',
        inputProps: { timeline: extraTimeline },
        puppeteerInstance: browser,
      });

      const p2Tiles: string[] = [];
      for (let i = 0; i < KAFE_EXTRA_QA_CAMERAS.length; i++) {
        const item = KAFE_EXTRA_QA_CAMERAS[i];
        const beat = extraTimeline.beats[i];
        const offsetSec = item.preset === 'kafe_fourth_wall_snap' ? 0.8 : 0.62;
        const frame = Math.min(
          extraComp.durationInFrames - 1,
          Math.max(1, Math.round((beat.startSec + offsetSec) * 30)),
        );
        const rawPath = path.join(tilesDir, `p2_raw_${i}.png`);
        const labeledPath = path.join(tilesDir, `p2_tile_${i}.png`);

        await renderStill({
          composition: extraComp,
          serveUrl,
          output: rawPath,
          frame,
          inputProps: { timeline: extraTimeline },
          puppeteerInstance: browser,
          scale: 0.35,
          chromiumOptions: { gl: 'angle' },
          overwrite: true,
        });

        const safeLabel = item.label.replace(/[:|'"\\]/g, ' ');
        execFileSync(
          'ffmpeg',
          [
            '-y',
            '-i',
            rawPath,
            '-vf',
            `drawtext=fontfile='C\\:/Windows/Fonts/arial.ttf':text='${safeLabel}':x=10:y=10:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.72:boxborderw=5`,
            labeledPath,
          ],
          { stdio: 'ignore' },
        );
        p2Tiles.push(labeledPath);
      }

      const allTiles = [...p1Tiles, ...p2Tiles];
      const allCols = 5;
      const allInputArgs: string[] = [];
      const allLayoutParts: string[] = [];
      for (let i = 0; i < allTiles.length; i++) {
        allInputArgs.push('-i', allTiles[i]);
        const col = i % allCols;
        const row = Math.floor(i / allCols);
        allLayoutParts.push(`${col * (tileW + pad)}_${row * (tileH + pad)}`);
      }
      execFileSync(
        'ffmpeg',
        [
          '-y',
          ...allInputArgs,
          '-filter_complex',
          `${allTiles.map((_, i) => `[${i}:v]`).join('')}xstack=inputs=${allTiles.length}:layout=${allLayoutParts.join('|')}:fill=0x141820[out]`,
          '-map',
          '[out]',
          '-frames:v',
          '1',
          outSheet,
        ],
        { stdio: 'ignore' },
      );
      const oldP2 = path.join(outDir, `${sceneId}_studio_qa_p2.png`);
      if (fs.existsSync(oldP2)) fs.rmSync(oldP2, { force: true });
      console.log(`[Stage QA] Combined all ${allTiles.length} camera techniques into 1 contact sheet: ${outSheet} (5x3 grid).`);
    }

    if (sceneId === 'stage_kosan') {
      const individualDir = path.join(outDir, 'kosan_cameras');
      fs.rmSync(individualDir, { recursive: true, force: true });
      fs.mkdirSync(individualDir, { recursive: true });

      // Export crisp 540x960 individual PNGs for Role 1..6 first
      const totalCams = roles.length + KOSAN_EXTRA_QA_CAMERAS.length;
      for (let i = 0; i < roles.length; i++) {
        const role = roles[i];
        const camSpec = manifest.camera_roles[role];
        const beat = timeline.beats[i];
        const sampleOffsetSec = role === 'twist_reveal' ? 0.92 : 0.62;
        const frame = Math.min(
          composition.durationInFrames - 1,
          Math.max(1, Math.round((beat.startSec + sampleOffsetSec) * 30)),
        );
        const num = String(i + 1).padStart(2, '0');
        const indivPath = path.join(individualDir, `${num}_${camSpec.preset}.png`);
        await renderStill({
          composition,
          serveUrl,
          output: indivPath,
          frame,
          inputProps: { timeline },
          puppeteerInstance: browser,
          scale: 0.5,
          chromiumOptions: { gl: 'angle' },
          overwrite: true,
        });
        console.log(`[Stage QA] Rendered individual camera ${num}/${totalCams} -> ${path.basename(indivPath)}`);
      }

      const p1Tiles = roles.map((_, i) => path.join(tilesDir, `tile_${i}.png`));
      let kosanCursorSec = 0;
      const extraBeats: TimelineBeat[] = KOSAN_EXTRA_QA_CAMERAS.map((item) => {
        const beatDur = item.preset === 'kosan_fourth_wall_snap' ? 0.65 : 0.52;
        const startSec = Number(kosanCursorSec.toFixed(2));
        kosanCursorSec += beatDur;
        const actorStates: Record<string, ActorBeatState> = {};
        manifest.character_slots.forEach((slot, sIdx) => {
          const id = sIdx === 0 ? 'hero' : `dummy_${sIdx + 1}`;
          actorStates[id] = {
            pose: 'idle',
            posture: slot.default_posture,
            prop: 'none',
            leftProp: 'none',
            face: { eyes: 'neutral', brows: 'neutral', mouth: 'closed_neutral', fx: 'none' },
            lookAtCamera: false,
            visible: true,
          };
        });
        if (actorStates.dummy_2) {
          // Ibu Kos (Bu Rohmah) at doorway with v5.0 smug deadpan
          actorStates.dummy_2.pose = 'tangan_di_pinggang';
          actorStates.dummy_2.acting = 'smug_lean';
          actorStates.dummy_2.face = {
            eyes: 'squint_sharp',
            brows: 'smug_arch',
            mouth: 'smirk_pede',
            fx: 'none',
          };
        }
        if (item.preset === 'kosan_door_counterpart_tight' && actorStates.dummy_2) {
          actorStates.dummy_2.acting = 'shrug_helpless';
          actorStates.dummy_2.face = {
            eyes: 'deadpan',
            brows: 'skeptic_right',
            mouth: 'smirk_pede',
            fx: 'none',
          };
        }
        if (item.preset === 'kosan_two_shot_door' && actorStates.hero && actorStates.dummy_4) {
          // Showcase Raka standing at center facing Ibu Kos at doorway!
          actorStates.dummy_4.visible = false;
          actorStates.hero.slotOverride = 'slot_kosan_center';
          actorStates.hero.posture = 'standing';
          actorStates.hero.acting = 'shrug_helpless';
          actorStates.hero.face = {
            eyes: 'squint_sharp',
            brows: 'skeptic_left',
            mouth: 'pout',
            fx: 'sweat_drop',
          };
        }
        if (item.preset === 'kosan_two_shot_desk_friend' && actorStates.hero && actorStates.dummy_4) {
          // Showcase Raka at desk + Teman Kos at center!
          actorStates.hero.acting = 'lean_in_curious';
          actorStates.hero.face = {
            eyes: 'squint_sharp',
            brows: 'skeptic_left',
            mouth: 'pout',
            fx: 'anger_vein',
          };
          actorStates.dummy_4.acting = 'smug_lean';
          actorStates.dummy_4.face = {
            eyes: 'happy_arc',
            brows: 'smug_arch',
            mouth: 'smirk_pede',
            fx: 'none',
          };
        }
        if (item.preset === 'kosan_ots_door_to_hero' && actorStates.hero) {
          actorStates.hero.acting = 'plead_hands';
          actorStates.hero.face = {
            eyes: 'pleading',
            brows: 'worried',
            mouth: 'grit_teeth',
            fx: 'sweat_drop',
          };
        }
        if (item.preset === 'kosan_dutch_panic' && actorStates.hero) {
          actorStates.hero.acting = 'shock_recoil';
          actorStates.hero.face = {
            eyes: 'panic_wide',
            brows: 'worried',
            mouth: 'jaw_drop',
            fx: 'sweat_flood',
          };
        }
        if (item.preset === 'kosan_vertigo_panic' && actorStates.hero) {
          actorStates.hero.acting = 'facepalm_slump';
          actorStates.hero.face = {
            eyes: 'squint_sharp',
            brows: 'angry',
            mouth: 'grit_teeth',
            fx: 'anger_vein',
          };
        }
        if (item.preset === 'kosan_hero_orbit_smug' && actorStates.hero) {
          actorStates.hero.acting = 'smug_lean';
          actorStates.hero.face = {
            eyes: 'sparkle_hope',
            brows: 'smug_arch',
            mouth: 'smirk_pede',
            fx: 'sparkle_aura',
          };
        }
        if (item.preset === 'kosan_hook_pullout' && actorStates.hero) {
          actorStates.hero.acting = 'shock_recoil';
          actorStates.hero.face = {
            eyes: 'panic_wide',
            brows: 'worried',
            mouth: 'jaw_drop',
            fx: 'sweat_drop',
          };
        }
        if (item.preset === 'kosan_fourth_wall_snap' && actorStates.hero) {
          actorStates.hero.acting = 'fourth_wall_stare';
          actorStates.hero.lookAtCamera = true;
          actorStates.hero.face = {
            eyes: 'blank_void',
            brows: 'flat',
            mouth: 'flat_line',
            fx: 'dark_gloom',
          };
        }
        return {
          id: `extra_${item.preset}`,
          scene: sceneId,
          startSec,
          durationSec: beatDur,
          postPauseSec: 0,
          speaker: null,
          lipSync: false,
          audioEffect: 'none',
          audioFile: null,
          subtitle: `[kosan] ${item.preset}`,
          lighting: timeline.beats[0]?.lighting ?? 'golden_hour_kosan',
          camera: item.preset,
          stageState: {
            doorState: 'open',
            surfaceProps: [
              { slot: 'kosan_desk_left', prop: 'mug_kopi_kos' },
              { slot: 'kosan_desk_right', prop: 'cup_mie_instan' },
              { slot: 'kosan_desk_far_right', prop: 'kertas_tagihan_kos' },
              { slot: 'kosan_nightstand', prop: 'smartphone_loading' },
            ],
          },
          actorStates,
          uiOverlay: { type: 'none' },
          sfx: [],
        };
      });

      const extraTimeline: Timeline = {
        ...timeline,
        episodeId: `studio-qa-${sceneId}-p2`,
        beats: extraBeats,
      };
      const extraQaReport = validateTimelineObject(extraTimeline);
      printQaReport(`studio-qa-${sceneId}-p2`, extraQaReport);
      if (!extraQaReport.ok) {
        throw new Error(
          `Stage QA Extra Kosan Cameras Automated Linter FAILED with ${extraQaReport.errors.length} error(s).`,
        );
      }
      const extraComp = await selectComposition({
        serveUrl,
        id: 'SliceOfLifeEpisode',
        inputProps: { timeline: extraTimeline },
        puppeteerInstance: browser,
      });

      const p2Tiles: string[] = [];
      for (let i = 0; i < KOSAN_EXTRA_QA_CAMERAS.length; i++) {
        const item = KOSAN_EXTRA_QA_CAMERAS[i];
        const beat = extraTimeline.beats[i];
        const offsetSec = item.sampleOffsetSec ?? 0.6;
        const frame = Math.min(
          extraComp.durationInFrames - 1,
          Math.max(1, Math.round((beat.startSec + offsetSec) * 30)),
        );
        const num = String(roles.length + i + 1).padStart(2, '0');
        const indivPath = path.join(individualDir, `${num}_${item.preset}.png`);
        const rawPath = path.join(tilesDir, `p2_raw_${i}.png`);
        const labeledPath = path.join(tilesDir, `p2_tile_${i}.png`);

        await renderStill({
          composition: extraComp,
          serveUrl,
          output: indivPath,
          frame,
          inputProps: { timeline: extraTimeline },
          puppeteerInstance: browser,
          scale: 0.5,
          chromiumOptions: { gl: 'angle' },
          overwrite: true,
        });
        console.log(`[Stage QA] Rendered individual camera ${num}/${totalCams} -> ${path.basename(indivPath)}`);

        // Downscale to tile size for the combined master contact sheet
        execFileSync(
          'ffmpeg',
          [
            '-y',
            '-i',
            indivPath,
            '-vf',
            `scale=${tileW}:${tileH}`,
            rawPath,
          ],
          { stdio: 'ignore' },
        );

        const safeLabel = item.label.replace(/[:|'"\\]/g, ' ');
        execFileSync(
          'ffmpeg',
          [
            '-y',
            '-i',
            rawPath,
            '-vf',
            `drawtext=fontfile='C\\:/Windows/Fonts/arial.ttf':text='${safeLabel}':x=10:y=10:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.72:boxborderw=5`,
            labeledPath,
          ],
          { stdio: 'ignore' },
        );
        p2Tiles.push(labeledPath);
      }

      const allTiles = [...p1Tiles, ...p2Tiles];
      const allCols = 6;
      const allInputArgs: string[] = [];
      const allLayoutParts: string[] = [];
      for (let i = 0; i < allTiles.length; i++) {
        allInputArgs.push('-i', allTiles[i]);
        const col = i % allCols;
        const row = Math.floor(i / allCols);
        allLayoutParts.push(`${col * (tileW + pad)}_${row * (tileH + pad)}`);
      }
      execFileSync(
        'ffmpeg',
        [
          '-y',
          ...allInputArgs,
          '-filter_complex',
          `${allTiles.map((_, i) => `[${i}:v]`).join('')}xstack=inputs=${allTiles.length}:layout=${allLayoutParts.join('|')}:fill=0x141820[out]`,
          '-map',
          '[out]',
          '-frames:v',
          '1',
          outSheet,
        ],
        { stdio: 'ignore' },
      );
      console.log(
        `[Stage QA] Saved ${totalCams} individual camera PNGs in ${individualDir} + master ${totalCams}-camera sheet: ${outSheet}`,
      );
    }

    if (sceneId === 'barbershop') {
      const individualDir = path.join(outDir, 'barbershop_cameras');
      fs.rmSync(individualDir, { recursive: true, force: true });
      fs.mkdirSync(individualDir, { recursive: true });

      const totalCams = roles.length + BARBERSHOP_EXTRA_QA_CAMERAS.length;
      for (let i = 0; i < roles.length; i++) {
        const role = roles[i];
        const camSpec = manifest.camera_roles[role];
        const beat = timeline.beats[i];
        const sampleOffsetSec = role === 'twist_reveal' ? 0.92 : 0.62;
        const frame = Math.min(
          composition.durationInFrames - 1,
          Math.max(1, Math.round((beat.startSec + sampleOffsetSec) * 30)),
        );
        const num = String(i + 1).padStart(2, '0');
        const indivPath = path.join(individualDir, `${num}_${camSpec.preset}.png`);
        await renderStill({
          composition,
          serveUrl,
          output: indivPath,
          frame,
          inputProps: { timeline },
          puppeteerInstance: browser,
          scale: 0.5,
          chromiumOptions: { gl: 'angle' },
          overwrite: true,
        });
        console.log(`[Stage QA] Rendered individual camera ${num}/${totalCams} -> ${path.basename(indivPath)}`);
      }

      const p1Tiles = roles.map((_, i) => path.join(tilesDir, `tile_${i}.png`));
      let barberCursorSec = 0;
      const extraBeats: TimelineBeat[] = BARBERSHOP_EXTRA_QA_CAMERAS.map((item) => {
        const beatDur = item.preset === 'barber_fourth_wall_snap' ? 0.72 : 0.58;
        const startSec = Number(barberCursorSec.toFixed(2));
        barberCursorSec += beatDur;
        const actorStates: Record<string, ActorBeatState> = {};
        manifest.character_slots.forEach((slot, sIdx) => {
          const id = sIdx === 0 ? 'hero' : `dummy_${sIdx + 1}`;
          actorStates[id] = {
            pose: 'idle',
            posture: slot.default_posture,
            prop: 'none',
            leftProp: 'none',
            face: { eyes: 'neutral', brows: 'neutral', mouth: 'closed_neutral', fx: 'none' },
            lookAtCamera: false,
            visible: slot.slot_id !== 'pintu_barber',
          };
        });
        if (actorStates.dummy_2) {
          actorStates.dummy_2.pose = 'pegang_clipper_cukur';
          actorStates.dummy_2.prop = 'hair_clipper';
          actorStates.dummy_2.acting = 'smug_lean';
          actorStates.dummy_2.face = {
            eyes: 'deadpan',
            brows: 'smug_arch',
            mouth: 'smirk_pede',
            fx: 'none',
          };
        }
        if (actorStates.dummy_3) {
          actorStates.dummy_3.pose = 'cek_jam_tangan';
          actorStates.dummy_3.face = { eyes: 'squint_sharp', brows: 'flat', mouth: 'flat_line', fx: 'none' };
        }
        if (actorStates.dummy_4) {
          actorStates.dummy_4.face = { eyes: 'side_eye_left', brows: 'skeptic_right', mouth: 'closed_neutral', fx: 'none' };
        }
        if (item.preset === 'barber_hero_panic_dutch' && actorStates.hero) {
          actorStates.hero.acting = 'shock_recoil';
          actorStates.hero.face = {
            eyes: 'panic_wide',
            brows: 'worried',
            mouth: 'jaw_drop',
            fx: 'sweat_flood',
          };
        }
        if (item.preset === 'barber_vertigo_panic' && actorStates.hero) {
          actorStates.hero.acting = 'facepalm_slump';
          actorStates.hero.face = {
            eyes: 'squint_sharp',
            brows: 'angry',
            mouth: 'grit_teeth',
            fx: 'anger_vein',
          };
        }
        if (item.preset === 'barber_hero_orbit_smug' && actorStates.hero) {
          actorStates.hero.acting = 'smug_lean';
          actorStates.hero.face = {
            eyes: 'sparkle_hope',
            brows: 'smug_arch',
            mouth: 'smirk_pede',
            fx: 'sparkle_aura',
          };
        }
        if (item.preset === 'barber_hook_pullout' && actorStates.hero) {
          actorStates.hero.acting = 'shock_recoil';
          actorStates.hero.face = {
            eyes: 'panic_wide',
            brows: 'worried',
            mouth: 'jaw_drop',
            fx: 'sweat_drop',
          };
        }
        if (item.preset === 'barber_fourth_wall_snap' && actorStates.hero) {
          actorStates.hero.acting = 'fourth_wall_stare';
          actorStates.hero.lookAtCamera = true;
          actorStates.hero.face = {
            eyes: 'blank_void',
            brows: 'flat',
            mouth: 'flat_line',
            fx: 'dark_gloom',
          };
        }
        if (item.preset === 'barber_two_shot_chair' && actorStates.hero) {
          actorStates.hero.acting = 'plead_hands';
          actorStates.hero.face = {
            eyes: 'pleading',
            brows: 'worried',
            mouth: 'grit_teeth',
            fx: 'sweat_drop',
          };
        }
        if (item.preset === 'barber_barber_skakmat_low' && actorStates.dummy_2) {
          actorStates.dummy_2.acting = 'shrug_helpless';
          actorStates.dummy_2.face = {
            eyes: 'deadpan',
            brows: 'skeptic_right',
            mouth: 'smirk_pede',
            fx: 'none',
          };
        }

        return {
          id: `extra_${item.preset}`,
          scene: sceneId,
          startSec,
          durationSec: beatDur,
          postPauseSec: 0,
          speaker: null,
          lipSync: false,
          audioEffect: 'none',
          audioFile: null,
          subtitle: `[barber] ${item.preset}`,
          lighting: timeline.beats[0]?.lighting ?? 'warm_barbershop',
          camera: item.preset,
          stageState: {
            doorState: 'closed',
            surfaceProps: [
              { slot: 'barber_trolley_left', prop: 'spray_bottle' },
              { slot: 'barber_trolley_center', prop: 'hair_clipper' },
              { slot: 'barber_trolley_right', prop: 'barber_comb' },
              { slot: 'barber_console_center', prop: 'hand_mirror' },
            ],
          },
          actorStates,
          uiOverlay: { type: 'none' },
          sfx: [],
        };
      });

      const extraTimeline: Timeline = {
        ...timeline,
        episodeId: `studio-qa-${sceneId}-p2`,
        beats: extraBeats,
      };
      const extraQaReport = validateTimelineObject(extraTimeline);
      printQaReport(`studio-qa-${sceneId}-p2`, extraQaReport);
      if (!extraQaReport.ok) {
        throw new Error(
          `Stage QA Extra Barbershop Cameras Automated Linter FAILED with ${extraQaReport.errors.length} error(s).`,
        );
      }
      const extraComp = await selectComposition({
        serveUrl,
        id: 'SliceOfLifeEpisode',
        inputProps: { timeline: extraTimeline },
        puppeteerInstance: browser,
      });

      const p2Tiles: string[] = [];
      for (let i = 0; i < BARBERSHOP_EXTRA_QA_CAMERAS.length; i++) {
        const item = BARBERSHOP_EXTRA_QA_CAMERAS[i];
        const beat = extraTimeline.beats[i];
        const offsetSec = item.sampleOffsetSec ?? 0.42;
        const frame = Math.min(
          extraComp.durationInFrames - 1,
          Math.max(1, Math.round((beat.startSec + offsetSec) * 30)),
        );
        const num = String(roles.length + i + 1).padStart(2, '0');
        const indivPath = path.join(individualDir, `${num}_${item.preset}.png`);
        const rawPath = path.join(tilesDir, `b_p2_raw_${i}.png`);
        const labeledPath = path.join(tilesDir, `b_p2_tile_${i}.png`);

        await renderStill({
          composition: extraComp,
          serveUrl,
          output: indivPath,
          frame,
          inputProps: { timeline: extraTimeline },
          puppeteerInstance: browser,
          scale: 0.5,
          chromiumOptions: { gl: 'angle' },
          overwrite: true,
        });
        console.log(`[Stage QA] Rendered individual camera ${num}/${totalCams} -> ${path.basename(indivPath)}`);

        execFileSync(
          'ffmpeg',
          ['-y', '-i', indivPath, '-vf', `scale=${tileW}:${tileH}`, rawPath],
          { stdio: 'ignore' },
        );
        const safeLabel = item.label.replace(/[:|'"\\]/g, ' ');
        execFileSync(
          'ffmpeg',
          [
            '-y',
            '-i',
            rawPath,
            '-vf',
            `drawtext=fontfile='C\\:/Windows/Fonts/arial.ttf':text='${safeLabel}':x=10:y=10:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.72:boxborderw=5`,
            labeledPath,
          ],
          { stdio: 'ignore' },
        );
        p2Tiles.push(labeledPath);
      }

      const allTiles = [...p1Tiles, ...p2Tiles];
      const allCols = 6;
      const allInputArgs: string[] = [];
      const allLayoutParts: string[] = [];
      for (let i = 0; i < allTiles.length; i++) {
        allInputArgs.push('-i', allTiles[i]);
        const col = i % allCols;
        const row = Math.floor(i / allCols);
        allLayoutParts.push(`${col * (tileW + pad)}_${row * (tileH + pad)}`);
      }
      execFileSync(
        'ffmpeg',
        [
          '-y',
          ...allInputArgs,
          '-filter_complex',
          `${allTiles.map((_, i) => `[${i}:v]`).join('')}xstack=inputs=${allTiles.length}:layout=${allLayoutParts.join('|')}:fill=0x141820[out]`,
          '-map',
          '[out]',
          '-frames:v',
          '1',
          outSheet,
        ],
        { stdio: 'ignore' },
      );
      console.log(
        `[Stage QA] Saved ${totalCams} individual camera PNGs in ${individualDir} + master ${totalCams}-camera sheet: ${outSheet}`,
      );
    }

    if (sceneId === 'stage_warteg') {
      const individualDir = path.join(outDir, 'warteg_cameras');
      fs.rmSync(individualDir, { recursive: true, force: true });
      fs.mkdirSync(individualDir, { recursive: true });

      const totalCams = roles.length + WARTEG_EXTRA_QA_CAMERAS.length;
      for (let i = 0; i < roles.length; i++) {
        const role = roles[i];
        const camSpec = manifest.camera_roles[role];
        const beat = timeline.beats[i];
        const sampleOffsetSec = role === 'twist_reveal' ? 0.92 : 0.62;
        const frame = Math.min(
          composition.durationInFrames - 1,
          Math.max(1, Math.round((beat.startSec + sampleOffsetSec) * 30)),
        );
        const num = String(i + 1).padStart(2, '0');
        const indivPath = path.join(individualDir, `${num}_${camSpec.preset}.png`);
        await renderStill({
          composition,
          serveUrl,
          output: indivPath,
          frame,
          inputProps: { timeline },
          puppeteerInstance: browser,
          scale: 0.5,
          chromiumOptions: { gl: 'angle' },
          overwrite: true,
        });
        console.log(`[Stage QA] Rendered individual camera ${num}/${totalCams} -> ${path.basename(indivPath)}`);
      }

      const p1Tiles = roles.map((_, i) => path.join(tilesDir, `tile_${i}.png`));
      let wartegCursorSec = 0;
      const extraBeats: TimelineBeat[] = WARTEG_EXTRA_QA_CAMERAS.map((item) => {
        const beatDur = item.preset === 'warteg_fourth_wall_snap' ? 0.85 : 0.58;
        const startSec = Number(wartegCursorSec.toFixed(2));
        wartegCursorSec += beatDur;
        const actorStates: Record<string, ActorBeatState> = {};
        manifest.character_slots.forEach((slot, sIdx) => {
          const id = sIdx === 0 ? 'hero' : `dummy_${sIdx + 1}`;
          actorStates[id] = {
            pose: 'idle',
            posture: slot.default_posture,
            prop: 'none',
            leftProp: 'none',
            face: { eyes: 'neutral', brows: 'neutral', mouth: 'closed_neutral', fx: 'none' },
            lookAtCamera: false,
            visible: !(item.preset === 'warteg_point_ots' && slot.slot_id === 'slot_neighbor_sit'),
          };
        });
        if (actorStates.dummy_3) {
          // Ibu Warteg behind etalase
          actorStates.dummy_3.acting = 'smug_lean';
          actorStates.dummy_3.face = {
            eyes: 'deadpan',
            brows: 'smug_arch',
            mouth: 'smirk_pede',
            fx: 'none',
          };
        }
        if (item.preset === 'warteg_hero_panic_dutch' && actorStates.hero) {
          actorStates.hero.acting = 'shock_recoil';
          actorStates.hero.face = {
            eyes: 'panic_wide',
            brows: 'worried',
            mouth: 'jaw_drop',
            fx: 'sweat_flood',
          };
        }
        if (item.preset === 'warteg_vertigo_panic' && actorStates.hero) {
          actorStates.hero.acting = 'facepalm_slump';
          actorStates.hero.face = {
            eyes: 'squint_sharp',
            brows: 'angry',
            mouth: 'grit_teeth',
            fx: 'anger_vein',
          };
        }
        if (item.preset === 'warteg_hero_orbit_smug' && actorStates.hero) {
          actorStates.hero.acting = 'smug_lean';
          actorStates.hero.face = {
            eyes: 'sparkle_hope',
            brows: 'smug_arch',
            mouth: 'smirk_pede',
            fx: 'sparkle_aura',
          };
        }
        if (item.preset === 'warteg_hook_pullout' && actorStates.hero) {
          actorStates.hero.acting = 'shock_recoil';
          actorStates.hero.face = {
            eyes: 'panic_wide',
            brows: 'worried',
            mouth: 'jaw_drop',
            fx: 'sweat_drop',
          };
        }
        if (item.preset === 'warteg_fourth_wall_snap' && actorStates.hero) {
          actorStates.hero.acting = 'fourth_wall_stare';
          actorStates.hero.lookAtCamera = true;
          actorStates.hero.face = {
            eyes: 'blank_void',
            brows: 'flat',
            mouth: 'flat_line',
            fx: 'dark_gloom',
          };
        }
        if (item.preset === 'warteg_ibu_skakmat_low' && actorStates.dummy_3) {
          actorStates.dummy_3.acting = 'shrug_helpless';
          actorStates.dummy_3.face = {
            eyes: 'deadpan',
            brows: 'skeptic_right',
            mouth: 'smirk_pede',
            fx: 'none',
          };
        }

        return {
          id: `extra_${item.preset}`,
          scene: sceneId,
          startSec,
          durationSec: beatDur,
          postPauseSec: 0,
          speaker: null,
          lipSync: false,
          audioEffect: 'none',
          audioFile: null,
          subtitle: `[warteg] ${item.preset}`,
          lighting: timeline.beats[0]?.lighting ?? 'warm_warteg',
          camera: item.preset,
          stageState: {
            cashOnlySign: true,
            surfaceProps: [
              { slot: 'table_hero_plate', prop: 'piring_nasi_lauk' },
              { slot: 'table_hero_drink', prop: 'es_teh_manis' },
              { slot: 'table_hero_cash', prop: 'uang_15000' },
              { slot: 'table_center_kerupuk', prop: 'toples_kerupuk' },
              { slot: 'table_neighbor_plate', prop: 'piring_nasi_lauk' },
              { slot: 'table_neighbor_drink', prop: 'es_teh_manis' },
            ],
          },
          actorStates,
          uiOverlay: { type: 'none' },
          sfx: [],
        };
      });

      const extraTimeline: Timeline = {
        ...timeline,
        episodeId: `studio-qa-${sceneId}-p2`,
        beats: extraBeats,
      };
      const extraQaReport = validateTimelineObject(extraTimeline);
      printQaReport(`studio-qa-${sceneId}-p2`, extraQaReport);
      if (!extraQaReport.ok) {
        throw new Error(
          `Stage QA Extra Warteg Cameras Automated Linter FAILED with ${extraQaReport.errors.length} error(s).`,
        );
      }
      const extraComp = await selectComposition({
        serveUrl,
        id: 'SliceOfLifeEpisode',
        inputProps: { timeline: extraTimeline },
        puppeteerInstance: browser,
      });

      const p2Tiles: string[] = [];
      for (let i = 0; i < WARTEG_EXTRA_QA_CAMERAS.length; i++) {
        const item = WARTEG_EXTRA_QA_CAMERAS[i];
        const beat = extraTimeline.beats[i];
        const offsetSec = item.sampleOffsetSec ?? 0.4;
        const frame = Math.min(
          extraComp.durationInFrames - 1,
          Math.max(1, Math.round((beat.startSec + offsetSec) * 30)),
        );
        const num = String(roles.length + i + 1).padStart(2, '0');
        const indivPath = path.join(individualDir, `${num}_${item.preset}.png`);
        const rawPath = path.join(tilesDir, `w_p2_raw_${i}.png`);
        const labeledPath = path.join(tilesDir, `w_p2_tile_${i}.png`);

        await renderStill({
          composition: extraComp,
          serveUrl,
          output: indivPath,
          frame,
          inputProps: { timeline: extraTimeline },
          puppeteerInstance: browser,
          scale: 0.5,
          chromiumOptions: { gl: 'angle' },
          overwrite: true,
        });
        console.log(`[Stage QA] Rendered individual camera ${num}/${totalCams} -> ${path.basename(indivPath)}`);

        execFileSync(
          'ffmpeg',
          ['-y', '-i', indivPath, '-vf', `scale=${tileW}:${tileH}`, rawPath],
          { stdio: 'ignore' },
        );
        const safeLabel = item.label.replace(/[:|'"\\]/g, ' ');
        execFileSync(
          'ffmpeg',
          [
            '-y',
            '-i',
            rawPath,
            '-vf',
            `drawtext=fontfile='C\\:/Windows/Fonts/arial.ttf':text='${safeLabel}':x=10:y=10:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.72:boxborderw=5`,
            labeledPath,
          ],
          { stdio: 'ignore' },
        );
        p2Tiles.push(labeledPath);
      }

      const allTiles = [...p1Tiles, ...p2Tiles];
      const allCols = 6;
      const allInputArgs: string[] = [];
      const allLayoutParts: string[] = [];
      for (let i = 0; i < allTiles.length; i++) {
        allInputArgs.push('-i', allTiles[i]);
        const col = i % allCols;
        const row = Math.floor(i / allCols);
        allLayoutParts.push(`${col * (tileW + pad)}_${row * (tileH + pad)}`);
      }
      execFileSync(
        'ffmpeg',
        [
          '-y',
          ...allInputArgs,
          '-filter_complex',
          `${allTiles.map((_, i) => `[${i}:v]`).join('')}xstack=inputs=${allTiles.length}:layout=${allLayoutParts.join('|')}:fill=0x141820[out]`,
          '-map',
          '[out]',
          '-frames:v',
          '1',
          outSheet,
        ],
        { stdio: 'ignore' },
      );
      console.log(
        `[Stage QA] Saved ${totalCams} individual camera PNGs in ${individualDir} + master ${totalCams}-camera sheet: ${outSheet}`,
      );
    }

    return outSheet;
  } finally {
    await browser.close({ silent: true });
    fs.rmSync(tilesDir, { recursive: true, force: true });
  }
}

if (process.argv[1]?.includes('stage-qa')) {
  const arg = process.argv.slice(2).find((a) => !a.startsWith('--'));
  const parsed = SceneIdSchema.safeParse(arg);
  if (!parsed.success) {
    console.error(`Usage: npm run stage:qa -- <${SceneIdSchema.options.join('|')}>`);
    process.exit(1);
  }
  renderStageQaSheet(parsed.data).catch((err) => {
    console.error('[Stage QA Error]', err);
    process.exit(1);
  });
}
