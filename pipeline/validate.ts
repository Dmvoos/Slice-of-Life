import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  AudioManifestSchema,
  TimelineSchema,
  type AudioManifest,
  type LightingPresetId,
  type SceneId,
  type Timeline,
} from '../engine/schema/timeline.schema';
import { resolveCameraPreset, resolveSlotTransform } from '../engine/three/sets/registry';
import { getStageManifest, STAGE_MANIFESTS } from '../engine/three/sets/stageManifest';
import { THEME } from '../engine/theme';
import { evaluateAbtGate } from './abt-gate';
import { PUBLIC_AUDIO_DIR, PUBLIC_DIR, episodeAudioDir, episodeDir } from './paths';

/**
 * AUTOMATED QA LINTER (6 Mandatory Checks + Critic Gate)
 * 1. Verbatim Audio-Subtitle Check
 * 2. Manifest Integrity Check
 * 3. Story Prop Binding Check
 * 4. Spatial & Anti-Clipping Check
 * 5. UI Safe Zone & CTA Check
 * 6. Motion & Lighting Hygiene Check
 */

export interface QaCheckResult {
  id: number;
  name: string;
  ok: boolean;
  details: string;
}

export interface ValidationReport {
  ok: boolean;
  errors: string[];
  warnings: string[];
  checks: QaCheckResult[];
  totalDurationSec: number;
  uniqueCameras: number;
}

const DYNAMIC_CAMERAS = new Set([
  'slow_zoom_in_eyes',
  'dolly_in_establish',
  'kasir_push_in',
  'crash_zoom_kasir',
  'closeup_face_panic',
  'closeup_hero_sweat',
  'dutch_tilt_chaos',
  'outdoor_phone_pov_pullback',
  'outdoor_exit_walk',
  'outdoor_punchline_shock',
  'outdoor_parkir_gratis',
  'barber_wide_establish',
  'barber_mirror_ots',
  'barber_closeup_hero',
  'barber_closeup_npc',
  'barber_punchline_reveal',
  'barber_two_shot_chair',
  'barber_hook_pullout',
  'barber_trolley_macro',
  'barber_hero_panic_dutch',
  'barber_barber_skakmat_low',
  'barber_fourth_wall_snap',
  'barber_vertigo_panic',
  'barber_hair_tilt_reveal',
  'barber_hero_orbit_smug',
  'barber_waiting_pressure',
  'barber_pricelist_shock',
  'barber_catalog_reveal',
  'barber_ots_barber_to_hero',
  'warteg_wide_establish',
  'warteg_hero_medium',
  'warteg_hero_closeup',
  'warteg_ibu_reaction',
  'warteg_cash_only_reveal',
  'warteg_neighbor_reaction',
  'warteg_point_ots',
  'warteg_fourth_wall_stare',
  'warteg_hero_panic_dutch',
  'warteg_ibu_reaction_tight',
  'warteg_ibu_skakmat_low',
  'warteg_table_money_reveal',
  'warteg_hero_defeat_high',
  'warteg_hook_pullout',
  'warteg_hero_orbit_smug',
  'warteg_vertigo_panic',
  'warteg_bench_two_shot',
  'warteg_neighbor_plate_macro',
  'warteg_ibu_serve_tilt',
  'warteg_fourth_wall_snap',
  'kafe_wide_establish',
  'kafe_hero_medium',
  'kafe_hero_closeup',
  'kafe_hero_panic_dutch',
  'kafe_hero_defeat_high',
  'kafe_barista_reaction',
  'kafe_barista_skakmat_low',
  'kafe_ots_barista',
  'kafe_queue_pressure',
  'kafe_table_cup_reveal',
  'kafe_fourth_wall_stare',
  'kafe_hook_pullout',
  'kafe_hero_orbit_smug',
  'kafe_barista_tilt_serve',
  'kafe_vertigo_panic',
  'kafe_ots_barista_to_raka',
  'kafe_prop_insert_macro',
  'kafe_dutch_panic',
  'kafe_low_angle_menu_shock',
  'kafe_low_angle_menu_addon',
  'kafe_queue_compress',
  'kafe_top_down_counter',
  'kafe_fourth_wall_snap',
  'kosan_wide_establish',
  'kosan_hero_medium',
  'kosan_hero_closeup',
  'kosan_door_counterpart',
  'kosan_bed_pressure',
  'kosan_fourth_wall_stare',
  'kosan_desk_macro',
  'kosan_ots_desk_screen',
  'kosan_dutch_panic',
  'kosan_vertigo_panic',
  'kosan_low_angle_door',
  'kosan_window_golden',
  'kosan_hook_pullout',
  'kosan_fourth_wall_snap',
  'kosan_vertical_tilt_reveal',
  'kosan_hero_orbit_smug',
  'kosan_pov_desk_glance',
  'kosan_evidence_pc_glow',
  'kosan_evidence_desk_lamp',
  'kosan_evidence_fan_spin',
  'kosan_evidence_power_strip',
  'kosan_wall_door_silence',
  'kosan_two_shot_door',
  'kosan_two_shot_desk_friend',
  'kosan_ots_hero_to_door',
  'kosan_ots_door_to_hero',
  'kosan_door_counterpart_tight',
  'kosan_hook_pullout_safe',
  'kosan_low_angle_door_balanced',
  'kosan_door_counterpart_gesture',
  'kosan_monitor_screen_clean',
  'kosan_desk_cup_speaker',
]);

const MONITOR_TEXT_CAMERAS = new Set([
  'kosan_ots_desk_screen',
  'kosan_monitor_screen_clean',
  'kosan_pov_desk_glance',
  'kosan_evidence_pc_glow',
]);

const STATIC_OBJECT_CUTAWAY_CAMERAS = new Set([
  'kosan_evidence_desk_lamp',
  'kosan_evidence_fan_spin',
  'kosan_evidence_power_strip',
  'kosan_wall_door_silence',
]);

const NON_FACE_OBJECT_CAMERAS = new Set([
  ...MONITOR_TEXT_CAMERAS,
  ...STATIC_OBJECT_CUTAWAY_CAMERAS,
  'kosan_desk_macro',
  'kosan_desk_cup_speaker',
  'kafe_prop_insert_macro',
  'kafe_top_down_counter',
  'kafe_low_angle_menu_shock',
  'kafe_low_angle_menu_addon',
  'warteg_cash_only_reveal',
  'warteg_neighbor_plate_macro',
  'barber_trolley_macro',
  'barber_pricelist_shock',
  'barber_catalog_reveal',
  'macro_insert_hp',
  'outdoor_parkir_gratis',
  'outdoor_phone_green',
]);

const BACK_VIEW_OPENING_CAMERAS = new Set([
  'warteg_wide_establish',
  'warteg_point_ots',
  'kafe_wide_establish',
  'kafe_ots_barista',
  'kafe_ots_barista_to_raka',
  'kosan_ots_desk_screen',
  'kosan_ots_hero_to_door',
  'kosan_ots_door_to_hero',
  'barber_ots_barber_to_hero',
]);

const DISTANT_WIDE_OPENING_CAMERAS = new Set([
  'wide_establish',
  'outdoor_wide_exit',
  'barber_wide_establish',
  'warteg_wide_establish',
  'kafe_wide_establish',
  'kosan_wide_establish',
]);

const TIGHT_HEAD_CAMERAS = new Set([
  'ecu_hero_eyes',
  'warteg_hero_closeup',
  'warteg_fourth_wall_stare',
  'warteg_hook_pullout',
  'warteg_vertigo_panic',
  'warteg_fourth_wall_snap',
  'barber_closeup_hero',
  'barber_closeup_npc',
  'barber_hook_pullout',
  'barber_hero_panic_dutch',
  'barber_vertigo_panic',
  'barber_fourth_wall_snap',
  'barber_punchline_reveal',
  'kafe_hero_closeup',
  'kafe_dutch_panic',
  'kafe_vertigo_panic',
  'kafe_fourth_wall_stare',
  'kafe_fourth_wall_snap',
  'kafe_hook_pullout',
  'kosan_hero_closeup',
  'kosan_dutch_panic',
  'kosan_vertigo_panic',
  'kosan_fourth_wall_stare',
  'kosan_fourth_wall_snap',
  'kosan_hook_pullout',
  'kosan_door_counterpart_tight',
]);

// Cameras that specifically isolate Hero vs Counterpart (for Speaker-Camera Mismatch check)
const HERO_FOCUS_CAMERAS = new Set([
  'medium_hero',
  'closeup_face_panic',
  'closeup_hero_sweat',
  'slow_zoom_in_eyes',
  'ecu_hero_eyes',
  'barber_closeup_hero',
  'barber_hook_pullout',
  'barber_hero_panic_dutch',
  'barber_fourth_wall_snap',
  'barber_vertigo_panic',
  'barber_hero_orbit_smug',
  'barber_ots_barber_to_hero',
  'warteg_hero_medium',
  'warteg_hero_closeup',
  'warteg_fourth_wall_stare',
  'warteg_fourth_wall_snap',
  'warteg_hook_pullout',
  'warteg_hero_panic_dutch',
  'warteg_hero_defeat_high',
  'warteg_hero_orbit_smug',
  'warteg_vertigo_panic',
  'kafe_hero_medium',
  'kafe_hero_closeup',
  'kafe_hero_panic_dutch',
  'kafe_hero_defeat_high',
  'kafe_fourth_wall_stare',
  'kafe_fourth_wall_snap',
  'kafe_hook_pullout',
  'kafe_hero_orbit_smug',
  'kafe_vertigo_panic',
  'kafe_dutch_panic',
  'kafe_ots_barista_to_raka',
  'kosan_hero_medium',
  'kosan_hero_closeup',
  'kosan_fourth_wall_stare',
  'kosan_fourth_wall_snap',
  'kosan_hook_pullout',
  'kosan_hook_pullout_safe',
  'kosan_dutch_panic',
  'kosan_vertigo_panic',
  'kosan_hero_orbit_smug',
  'kosan_ots_door_to_hero',
]);

const COUNTERPART_FOCUS_CAMERAS = new Set([
  'kasir_deadpan',
  'kasir_push_in',
  'crash_zoom_kasir',
  'barber_closeup_npc',
  'barber_barber_skakmat_low',
  'warteg_ibu_reaction',
  'warteg_ibu_reaction_tight',
  'warteg_ibu_skakmat_low',
  'warteg_ibu_serve_tilt',
  'warteg_neighbor_reaction',
  'kafe_barista_reaction',
  'kafe_barista_skakmat_low',
  'kafe_barista_tilt_serve',
  'kafe_ots_barista',
  'kosan_door_counterpart',
  'kosan_door_counterpart_tight',
  'kosan_door_counterpart_gesture',
  'kosan_low_angle_door',
  'kosan_low_angle_door_balanced',
  'kosan_ots_hero_to_door',
]);

const EXPRESSIVE_HAND_POSES = new Set(['nunjuk', 'melambaikan_tangan']);
const SCREEN_KEYWORD_REGEX = /\b(chat|pesan|grup|pengumuman|notifikasi)\b/i;

const LEGACY_MOOD_EQUIVALENTS = new Set<LightingPresetId>([
  'minimarket_normal',
  'dramatic_spotlight',
  'panic_red_pulse',
  'freeze_awkward',
  'outdoor_daylight',
  'pressure_vignette',
  'interrogation_spotlight',
  'outdoor_phone_glow',
]);

function distXZ(a: [number, number, number], b: [number, number, number]): number {
  return Math.hypot(a[0] - b[0], a[2] - b[2]);
}

function dist3D(a: [number, number, number], b: [number, number, number]): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function toLogicalBeatId(shotId: string): string {
  return shotId.replace(/(\d)(?:_hold|[a-z])$/i, '$1');
}

function isStrictDynamicCameraEpisode(episodeId: string): boolean {
  const m = episodeId.match(/^ep-(\d+)/i);
  return Boolean(m && Number(m[1]) >= 12);
}

function isHyperDynamicCutEpisode(episodeId: string): boolean {
  const m = episodeId.match(/^ep-(\d+)/i);
  // Keep ep-014 backward-compatible with its 2.0s hyper-cut experiment; ep-015+ uses v5.0 Motivated Dynamic Pacing
  return Boolean(m && Number(m[1]) === 14);
}

function isV5WartegDnaEpisode(episodeId: string): boolean {
  const m = episodeId.match(/^ep-(\d+)/i);
  return Boolean(m && Number(m[1]) >= 15 && Number(m[1]) < 20);
}

function isV7DeadpanStoryEpisode(episodeId: string): boolean {
  const m = episodeId.match(/^ep-(\d+)/i);
  return Boolean(m && Number(m[1]) >= 20);
}

function isV72TightStoryEpisode(episodeId: string): boolean {
  const m = episodeId.match(/^ep-(\d+)/i);
  return Boolean(m && Number(m[1]) >= 21);
}

function isShotOfManifestBeat(shotId: string, manifestBeatId: string): boolean {
  if (shotId === manifestBeatId) return true;
  if (shotId.startsWith(`${manifestBeatId}_`)) return true;
  if (shotId.startsWith(manifestBeatId) && /\d$/.test(manifestBeatId)) {
    return /^[a-z](?:$|_)/i.test(shotId.slice(manifestBeatId.length));
  }
  return false;
}

function collectBeatProps(beat: Timeline['beats'][number]): Set<string> {
  const props = new Set<string>();
  for (const aState of Object.values(beat.actorStates)) {
    if (aState.visible === false) continue;
    if (aState.prop && aState.prop !== 'none') props.add(aState.prop);
    if (aState.leftProp && aState.leftProp !== 'none') props.add(aState.leftProp);
  }
  for (const sp of beat.stageState?.surfaceProps ?? []) {
    if (sp.prop && sp.prop !== 'none') props.add(sp.prop);
  }
  return props;
}

export function validateTimelineObject(
  timeline: Timeline,
  audioManifest?: AudioManifest,
): ValidationReport {
  const errors: string[] = [];
  const warnings: string[] = [];

  const c1Errors: string[] = [];
  const c2Errors: string[] = [];
  const c3Errors: string[] = [];
  const c4Errors: string[] = [];
  const c5Errors: string[] = [];
  const c6Errors: string[] = [];

  const pushCheckErr = (bucket: string[], msg: string) => {
    bucket.push(msg);
    errors.push(msg);
  };

  // --- CHECK 1: Audio-Subtitle Verbatim Match & Anti-Duplication ---
  if (audioManifest) {
    const normalizeText = (s: string) => s.replace(/\s+/g, ' ').trim();
    for (const mBeat of audioManifest.beats) {
      const expected = normalizeText(mBeat.text);
      const matchingShots = timeline.beats.filter(
        (b) =>
          b.id === mBeat.id ||
          (isShotOfManifestBeat(b.id, mBeat.id) &&
            b.speaker === mBeat.speaker &&
            !b.id.endsWith('_hold')),
      );
      const actual = normalizeText(matchingShots.map((b) => b.subtitle ?? '').join(' '));
      if (!expected && actual) {
        pushCheckErr(
          c1Errors,
          `[Check 1] Silent beat "${mBeat.id}" displays unexpected subtitle "${actual}".`,
        );
      } else if (expected && actual !== expected) {
        pushCheckErr(
          c1Errors,
          `[Check 1] Audio-Subtitle mismatch on "${mBeat.id}": subtitle="${actual}" !== TTS="${expected}".`,
        );
      }
    }
  }

  // --- CHECK 2 & 4 Base: Actor & Slot integrity ---
  const actorMap = new Map(timeline.actors.map((a) => [a.id, a]));
  const seenActors = new Set<string>();
  const seenSlots = new Set<string>();
  for (const actor of timeline.actors) {
    if (seenActors.has(actor.id)) {
      pushCheckErr(c2Errors, `[Check 2] Duplicate actor ID: "${actor.id}"`);
    }
    seenActors.add(actor.id);
    if (seenSlots.has(actor.slot)) {
      pushCheckErr(c4Errors, `[Check 4] 3D Slot collision: multiple actors on slot "${actor.slot}"`);
    }
    seenSlots.add(actor.slot);
  }

  if (timeline.bgm.track !== 'none') {
    const bgmPath = path.join(PUBLIC_AUDIO_DIR, `${timeline.bgm.track}.wav`);
    if (!fs.existsSync(bgmPath)) {
      pushCheckErr(c2Errors, `[Check 2] Missing BGM file: ${bgmPath}`);
    }
  }

  // --- CHECK 5: UI Safe Zone Static Rules ---
  if (THEME.safeZone.top < 270) {
    pushCheckErr(
      c5Errors,
      `[Check 5] THEME.safeZone.top=${THEME.safeZone.top} (<270px reserved top zone).`,
    );
  }
  if (THEME.safeZone.subtitleBottom < 380 || THEME.safeZone.subtitleBottom > 580) {
    pushCheckErr(
      c5Errors,
      `[Check 5] THEME.safeZone.subtitleBottom=${THEME.safeZone.subtitleBottom} outside lower-third safe zone [380..580]px.`,
    );
  }
  const isTestClip = timeline.clipType === 'test_clip';
  const isStory60s = timeline.clipType === 'story_60s';
  const isInner4thWallMode = timeline.deliveryMode === 'inner_monologue_4th_wall';
  const isPureDiegeticMode = timeline.deliveryMode === 'pure_diegetic';
  const isStrictMotionEp = !isTestClip && isStrictDynamicCameraEpisode(timeline.episodeId);
  const isHyperDynamicEp = !isTestClip && isHyperDynamicCutEpisode(timeline.episodeId);
  const isV5Ep = !isTestClip && isV5WartegDnaEpisode(timeline.episodeId);
  const isV7Ep = !isTestClip && isV7DeadpanStoryEpisode(timeline.episodeId);
  const isV72Ep = !isTestClip && isV72TightStoryEpisode(timeline.episodeId);

  if (!isTestClip && !timeline.beats[0]?.hookBanner?.trim()) {
    pushCheckErr(
      c5Errors,
      '[Check 5] Identity Lock: Beat 0 MUST define "hookBanner" (3-5 words) at 00:00.0.',
    );
  }

  // ABT + Hook Gatekeeper check (strict on ep-008+, warn on legacy missing abtGate, strict fail on false checks)
  const endingTexts = [
    ...timeline.beats.slice(-2).map((b) => b.subtitle ?? ''),
    ...timeline.beats.slice(-2).map((b) => b.commentPrompt ?? ''),
  ];
  const abtEval = evaluateAbtGate({
    episodeId: timeline.episodeId,
    clipType: timeline.clipType,
    abtGate: timeline.abtGate,
    endingTexts,
  });
  warnings.push(...abtEval.warnings);
  for (const err of abtEval.errors) {
    pushCheckErr(c6Errors, err);
  }

  // Per-beat audit across Checks 1..6
  let prevEndSec = 0;
  let totalDurationSec = 0;
  let hasSilencePause = false;
  const uniqueCameras = new Set<string>();
  const cameraUseCounts = new Map<string, number>();
  const lastCameraShot = new Map<string, { idx: number; beatId: string }>();
  let contiguousCamSpanSec = 0;
  let lastHeroMotionSig = '';
  let contiguousHeroMotionSec = 0;
  let lastSpeakerMotionSig = '';
  let contiguousSpeakerMotionSec = 0;
  const fourthWallLogicalBeats = new Set<string>();
  const fourthWallStareSpans = new Map<string, number>();

  let phoneSpanSec = 0;
  let inPhoneSpan = false;
  let ctaSpanSec = 0;
  let inCtaSpan = false;
  let counterpartSpokenBeats = 0;
  let faceInteractionSec = 0;
  let firstCounterpartStartSec: number | null = null;
  let firstTwistStartSec: number | null = null;

  for (let i = 0; i < timeline.beats.length; i++) {
    const beat = timeline.beats[i];
    const prev = i > 0 ? timeline.beats[i - 1] : null;
    const beatSpan = beat.durationSec + beat.postPauseSec;
    const beatEnd = beat.startSec + beatSpan;
    const sceneId: SceneId = beat.scene ?? timeline.scene;
    const manifest = STAGE_MANIFESTS[sceneId];

    totalDurationSec = Math.max(totalDurationSec, beatEnd);
    uniqueCameras.add(beat.camera);
    const isHoldShot = beat.id.endsWith('_hold');
    if (!isHoldShot && (!prev || prev.camera !== beat.camera)) {
      cameraUseCounts.set(beat.camera, (cameraUseCounts.get(beat.camera) ?? 0) + 1);
    }
    contiguousCamSpanSec = prev && prev.camera === beat.camera ? contiguousCamSpanSec + beatSpan : beatSpan;

    if (beat.speaker === null || beat.postPauseSec >= 0.6) {
      hasSilencePause = true;
    }

    if (i === 0 && beat.startSec > 0.1) {
      pushCheckErr(c5Errors, `[Check 5] Beat "${beat.id}" starts late at ${beat.startSec}s.`);
    }
    if (
      !isTestClip &&
      i === 0 &&
      BACK_VIEW_OPENING_CAMERAS.has(beat.camera) &&
      (beat.speaker !== null || beat.deliveryType === 'raka_inner')
    ) {
      pushCheckErr(
        c6Errors,
        `[Check 6] Anti-Halusinasi (Face-First Hook): Beat "${beat.id}" at 00:00.0 uses back-view camera "${beat.camera}" while speaker/inner monologue is active.`,
      );
    }
    if (isV72Ep && i === 0 && DISTANT_WIDE_OPENING_CAMERAS.has(beat.camera)) {
      pushCheckErr(
        c6Errors,
        `[Check 6] v7.2 Face-First Opening (ep-021+): Beat "${beat.id}" at 00:00.0 uses distant wide camera "${beat.camera}". Open with a face-first medium/hook-pullout shot.`,
      );
    }
    if (isV72Ep && STATIC_OBJECT_CUTAWAY_CAMERAS.has(beat.camera) && beatSpan > 2.5) {
      pushCheckErr(
        c6Errors,
        `[Check 6] v7.2 Anti-Dead-Cutaway (ep-021+): Beat "${beat.id}" holds static/empty cutaway "${beat.camera}" for ${beatSpan.toFixed(2)}s (>2.5s max). Keep object/door cutaways <= 1.5s.`,
      );
    }
    const beatTags = new Set(beat.tags ?? []);
    if (
      firstCounterpartStartSec === null &&
      (beat.deliveryType === 'counterpart_spoken' ||
        (beat.speaker !== null && beat.speaker !== 'hero' && beat.speaker !== 'narator'))
    ) {
      firstCounterpartStartSec = beat.startSec;
    }
    if (
      firstTwistStartSec === null &&
      (beatTags.has('plot_twist') || beatTags.has('visual_payoff'))
    ) {
      firstTwistStartSec = beat.startSec;
    }
    const isClosingCtaBeat =
      beatTags.has('closing_cta') ||
      (i === timeline.beats.length - 1 &&
        (Boolean(beat.commentPrompt?.trim()) ||
          beat.actorStates.hero?.acting === 'fourth_wall_stare'));
    const hasTimingTag = beatTags.has('dramatic_pause') || beatTags.has('comedic_timing');
    const isFalseRelief = beatTags.has('false_relief');
    const isVisualPayoff = beatTags.has('visual_payoff');
    const isTwistTagged = beatTags.has('plot_twist') || beatTags.has('irony');

    if (!isTestClip && (isInner4thWallMode || isPureDiegeticMode) && !isClosingCtaBeat && !isFalseRelief) {
      if (beat.speaker === null && beat.durationSec > 0.4 && !hasTimingTag) {
        pushCheckErr(
          c6Errors,
          `[Check 6] Zero Dead-Air: Mid-episode silent beat "${beat.id}" lasts ${beat.durationSec.toFixed(2)}s (>0.40s max without dramatic_pause/comedic_timing tag).`,
        );
      }
      if (beat.postPauseSec > 0.4 && !hasTimingTag) {
        pushCheckErr(
          c6Errors,
          `[Check 6] Zero Dead-Air: Beat "${beat.id}" postPauseSec=${beat.postPauseSec.toFixed(2)}s (>0.40s max without dramatic_pause/comedic_timing tag).`,
        );
      }
      if (hasTimingTag && (beat.speaker === null ? beat.durationSec : beat.postPauseSec) > 0.8) {
        pushCheckErr(
          c6Errors,
          `[Check 6] Zero Dead-Air: Tagged pause on "${beat.id}" exceeds 0.80s max before twist.`,
        );
      }
    }

    if (isFalseRelief) {
      const isV7SpokenRelief = isV7Ep && beat.speaker !== null;
      const minRelief = isV7SpokenRelief || isPureDiegeticMode ? 0.45 : 0.8;
      const maxRelief = isV7SpokenRelief ? 4.5 : isPureDiegeticMode ? 2.1 : 1.0;
      if (beat.durationSec < minRelief || beat.durationSec > maxRelief) {
        pushCheckErr(
          c6Errors,
          `[Check 6] False Relief "${beat.id}" duration=${beat.durationSec.toFixed(2)}s must be ${minRelief.toFixed(2)}-${maxRelief.toFixed(2)}s.`,
        );
      }
      const nextBeat = timeline.beats[i + 1];
      if (!nextBeat || !(nextBeat.tags ?? []).includes('visual_payoff')) {
        pushCheckErr(
          c6Errors,
          `[Check 6] False Relief "${beat.id}" must be immediately followed by a "visual_payoff" beat.`,
        );
      }
    }

    if (isVisualPayoff) {
      if (!prev || !(prev.tags ?? []).includes('false_relief')) {
        pushCheckErr(
          c6Errors,
          `[Check 6] Visual Payoff "${beat.id}" must follow a "false_relief" beat (0.8-1.0s).`,
        );
      }
      const hasJCut = beat.sfx.some((s) => s.atOffsetSec <= -0.15 && s.atOffsetSec >= -0.3);
      if (!hasJCut) {
        pushCheckErr(
          c6Errors,
          `[Check 6] Visual Payoff "${beat.id}" requires a J-Cut SFX trigger at atOffsetSec=-0.20 (0.2s before visual twist).`,
        );
      }
      if (beat.transition !== 'hard_cut' && beat.transition !== 'whip_pan') {
        pushCheckErr(
          c6Errors,
          `[Check 6] Visual Payoff "${beat.id}" must use transition "hard_cut" or "whip_pan".`,
        );
      }
    } else if (isTwistTagged && !isFalseRelief) {
      pushCheckErr(
        c6Errors,
        `[Check 6] Twist beat "${beat.id}" (plot_twist/irony) was not split into false_relief -> visual_payoff.`,
      );
    }
    if (i > 0) {
      const gap = beat.startSec - prevEndSec;
      if (gap < -0.05) {
        pushCheckErr(c6Errors, `[Check 6] Beat "${beat.id}" overlaps previous beat by ${Math.abs(gap).toFixed(2)}s.`);
      } else if (gap > 0.25) {
        pushCheckErr(c6Errors, `[Check 6] Dead air before "${beat.id}": gap=${gap.toFixed(2)}s (>0.25s).`);
      }
    }
    prevEndSec = beatEnd;

    // --- CHECK 2: Manifest Integrity ---
    if (!manifest) {
      pushCheckErr(c2Errors, `[Check 2] Beat "${beat.id}" references unregistered scene "${sceneId}".`);
    } else {
      if (!manifest.supported_cameras.includes(beat.camera)) {
        pushCheckErr(
          c2Errors,
          `[Check 2] Beat "${beat.id}" camera "${beat.camera}" is not registered in stage_manifest "${sceneId}".`,
        );
      }

      if (!manifest.mood_presets[beat.lighting] && !LEGACY_MOOD_EQUIVALENTS.has(beat.lighting)) {
        pushCheckErr(
          c2Errors,
          `[Check 2] Beat "${beat.id}" lighting "${beat.lighting}" is not registered in stage_manifest "${sceneId}".`,
        );
      }

      // Verify stage_manifest mood transitions are in 0.3..0.5s
      const moodSpec = manifest.mood_presets[beat.lighting];
      if (moodSpec && (moodSpec.transition_duration_sec < 0.3 || moodSpec.transition_duration_sec > 0.5)) {
        pushCheckErr(
          c6Errors,
          `[Check 6] Mood "${beat.lighting}" in "${sceneId}" has transition_duration_sec=${moodSpec.transition_duration_sec}s outside [0.3..0.5]s.`,
        );
      }

      // Surface prop slots exist in prop_anchors + anti-floating + duplicate slot check
      const seenSurfaceSlots = new Set<string>();
      for (const sp of beat.stageState?.surfaceProps ?? []) {
        if (seenSurfaceSlots.has(sp.slot)) {
          pushCheckErr(
            c4Errors,
            `[Check 4] Beat "${beat.id}" places multiple surfaceProps on "${sp.slot}".`,
          );
        }
        seenSurfaceSlots.add(sp.slot);
        const anchor = manifest.prop_anchors.find((a) => a.surface_slot === sp.slot);
        if (!anchor) {
          pushCheckErr(
            c2Errors,
            `[Check 2] Beat "${beat.id}" surfaceProp slot "${sp.slot}" missing in stage_manifest "${sceneId}".`,
          );
        } else if (anchor.surface_height_y <= 0) {
          pushCheckErr(
            c4Errors,
            `[Check 4] Beat "${beat.id}" surface anchor "${anchor.anchor_id}" has invalid height ${anchor.surface_height_y}.`,
          );
        }
      }

      // Verify camera headroom & anti-shake (Check 5 & Check 6)
      const roleMatch = Object.values(manifest.camera_roles).find(
        (r) => r.preset === beat.camera || r.alternates.includes(beat.camera),
      );
      if (roleMatch && roleMatch.safe_headroom_px < 270 && (beat.hookBanner || beat.uiOverlay.type !== 'none' || beat.commentPrompt)) {
        pushCheckErr(
          c5Errors,
          `[Check 5] Beat "${beat.id}" camera "${beat.camera}" headroom ${roleMatch.safe_headroom_px}px < 270px while UI banner/card active.`,
        );
      }
    }

    // --- CHECK 6: Motion & Lighting Hygiene (Zero Dead-Static + Fresh Angles) ---
    const baseCamCfg = resolveCameraPreset(sceneId, beat.camera);
    const camCfg = beat.cameraOverride ? { ...baseCamCfg, ...beat.cameraOverride } : baseCamCfg;
    if (camCfg.shakeAmp && camCfg.shakeAmp > 0) {
      pushCheckErr(
        c6Errors,
        `[Check 6] Beat "${beat.id}" camera "${beat.camera}" uses rough camera shake (shakeAmp=${camCfg.shakeAmp}). Banned in favor of micro-tremble.`,
      );
    }

    // Hook Framing Guard: warn if opening shot b01 uses narrow FOV + close distance risking eye/head crop in 9:16
    if (!isTestClip && (i === 0 || beat.id === 'b01')) {
      const camDist = dist3D(camCfg.position, camCfg.lookAt);
      if (camCfg.fov <= 24 && camDist < 2.4) {
        warnings.push(
          `[Check 6] Hook Framing Guard: Opening beat "${beat.id}" uses narrow FOV (${camCfg.fov}°) at close distance (${camDist.toFixed(2)}m < 2.40m) on "${beat.camera}", risking eye/head cropping in 9:16. Prefer "kosan_hook_pullout_safe" or a pullback cameraOverride.`,
        );
      }
    }

    // Speaker-Camera Mismatch Guard: FAIL if exactly 1 visible actor uses auto_lipsync but camera targets another character
    const lipsyncActors = Object.entries(beat.actorStates)
      .filter(([, aState]) => aState.visible !== false && aState.face.mouth === 'auto_lipsync')
      .map(([actorId]) => actorId);
    if (lipsyncActors.length === 1) {
      const activeLipsyncActor = lipsyncActors[0];
      if (activeLipsyncActor !== 'hero' && HERO_FOCUS_CAMERAS.has(beat.camera)) {
        pushCheckErr(
          c6Errors,
          `[Check 6] Speaker-Camera Mismatch: Beat "${beat.id}" has only "${activeLipsyncActor}" speaking (auto_lipsync), but camera "${beat.camera}" frames hero instead.`,
        );
      } else if (activeLipsyncActor === 'hero' && COUNTERPART_FOCUS_CAMERAS.has(beat.camera)) {
        pushCheckErr(
          c6Errors,
          `[Check 6] Speaker-Camera Mismatch: Beat "${beat.id}" has only "hero" speaking (auto_lipsync), but camera "${beat.camera}" frames a counterpart instead.`,
        );
      }
    }

    const hasAuthoredCameraMotion = Boolean(
      camCfg.dollyEndPosition ||
      camCfg.fovEnd !== undefined ||
      (camCfg.orbitDeg && Math.abs(camCfg.orbitDeg) > 0.01) ||
      DYNAMIC_CAMERAS.has(beat.camera),
    );

    if (!hasAuthoredCameraMotion && beatSpan > 2.4) {
      pushCheckErr(
        c6Errors,
        `[Check 6] Zero-Static Camera: Beat "${beat.id}" stays on static preset "${beat.camera}" for ${beatSpan.toFixed(1)}s (>2.4s max). Add dolly/orbit/FOV motion or split angle.`,
      );
    } else if (!hasAuthoredCameraMotion && beatSpan > 1.6 && beat.speaker !== null) {
      if (isStrictMotionEp) {
        pushCheckErr(
          c6Errors,
          `[Check 6] Zero-Static Camera: Beat "${beat.id}" uses static preset "${beat.camera}" (${beatSpan.toFixed(1)}s > 1.6s). Every scene MUST move or switch to a fresh angle.`,
        );
      } else {
        warnings.push(
          `Beat "${beat.id}" lasts ${beatSpan.toFixed(1)}s (>1.6s) on static camera "${beat.camera}". Add motion or micro-cut.`,
        );
      }
    }

    // --- v5.0 WARTEG DNA ACROSS ALL STAGES (ep-015+) ---
    if (isV5Ep) {
      // 1. Bright Feed Pop: Ban dark night_kosan / nightMode on ep-015+
      if (beat.lighting === 'night_kosan' || beat.stageState?.nightMode === true) {
        pushCheckErr(
          c6Errors,
          `[Check 6] v5.0 Bright Feed Pop (ep-015+): Beat "${beat.id}" uses dark night lighting/nightMode. Use bright/golden_hour_kosan default for thumb-stop feed visibility.`,
        );
      }
      // 2. Ban small monitor-text reading cameras (move numbers/info into bold UI Cards)
      if (MONITOR_TEXT_CAMERAS.has(beat.camera)) {
        pushCheckErr(
          c6Errors,
          `[Check 6] v5.0 Face-Interaction-Prop First (ep-015+): Beat "${beat.id}" uses monitor-reading camera "${beat.camera}". Replace with character reaction + large UI Card.`,
        );
      }
      // 3. Ban static object cutaways > 1.0s
      if (STATIC_OBJECT_CUTAWAY_CAMERAS.has(beat.camera) && beatSpan > 1.05) {
        pushCheckErr(
          c6Errors,
          `[Check 6] v5.0 Face-Interaction-Prop First (ep-015+): Static cutaway "${beat.camera}" on "${beat.id}" lasts ${beatSpan.toFixed(2)}s (>1.0s max).`,
        );
      }
      // 4. Track Face-Interaction-Prop First ratio (>= 80% of episode duration)
      const hasVisibleActor = Object.values(beat.actorStates).some((a) => a.visible !== false);
      if (hasVisibleActor && !NON_FACE_OBJECT_CAMERAS.has(beat.camera)) {
        faceInteractionSec += beatSpan;
      }
      // 5. Track active physical counterpart spoken beats
      if (
        beat.speaker &&
        beat.speaker !== 'hero' &&
        beat.speaker !== 'narator' &&
        beat.speaker !== 'narrator' &&
        beat.actorStates[beat.speaker]?.visible !== false
      ) {
        counterpartSpokenBeats++;
      }
    }

    // Fresh Angle Rule: reject long consecutive reuse of same camera (except closing 4th-wall lock)
    const isClosing4wLock =
      isClosingCtaBeat ||
      beat.deliveryType === 'raka_fourth_wall' ||
      beat.actorStates.hero?.acting === 'fourth_wall_stare';

    // Hyper-Dynamic Cut & Cooldown Rules (ep-014+ Permanent User Rule):
    // 1) No shot may hold the same camera/position/movement > 2.0s (2.05s float tolerance)
    // 2) No camera preset may be reused unless at least 3 distinct scenes have elapsed between uses
    // 3) No identical actor pose+acting may persist consecutively > 2.0s
    if (isHyperDynamicEp) {
      if (beatSpan > 2.05) {
        pushCheckErr(
          c6Errors,
          `[Check 6] Max 2.0s Motion/Position Rule (ep-014+): Beat "${beat.id}" holds camera "${beat.camera}" for ${beatSpan.toFixed(2)}s (>2.00s max). Split into sub-shots <= 2.0s with fresh angle & movement.`,
        );
      }
      const prevCamUse = lastCameraShot.get(beat.camera);
      if (prevCamUse) {
        const scenesBetween = i - prevCamUse.idx - 1;
        if (scenesBetween < 3) {
          pushCheckErr(
            c6Errors,
            `[Check 6] Camera Cooldown Rule (ep-014+): Camera "${beat.camera}" on "${beat.id}" (scene #${i + 1}) was used on "${prevCamUse.beatId}" (scene #${prevCamUse.idx + 1}) with only ${scenesBetween} scene(s) between (minimum 3 scenes required).`,
          );
        }
      }
      lastCameraShot.set(beat.camera, { idx: i, beatId: beat.id });

      const activeSpeakerId = beat.speaker && beat.actorStates[beat.speaker] ? beat.speaker : 'hero';
      const activeActor = beat.actorStates[activeSpeakerId];
      const speakerMotionSig = activeActor
        ? `${activeSpeakerId}|${activeActor.pose}|${activeActor.acting}|${activeActor.posture ?? ''}|${activeActor.slotOverride ?? ''}`
        : '';
      if (speakerMotionSig && speakerMotionSig === lastSpeakerMotionSig) {
        contiguousSpeakerMotionSec += beatSpan;
      } else {
        lastSpeakerMotionSig = speakerMotionSig;
        contiguousSpeakerMotionSec = beatSpan;
      }
      if (contiguousSpeakerMotionSec > 2.05) {
        pushCheckErr(
          c6Errors,
          `[Check 6] Anti-Repeat Motion Rule (ep-014+): Actor "${activeSpeakerId}" repeats identical pose/acting ("${activeActor?.pose}/${activeActor?.acting}") across consecutive shots up to "${beat.id}" (${contiguousSpeakerMotionSec.toFixed(2)}s > 2.00s max).`,
        );
      }

      const heroA = beat.actorStates.hero;
      const heroOnFocus =
        heroA &&
        heroA.visible !== false &&
        (beat.speaker === 'hero' || beat.speaker === null || beat.camera.includes('hero') || beat.camera.includes('fourth_wall') || beat.camera.includes('hook') || beat.camera.includes('vertigo'));
      const heroMotionSig = heroOnFocus
        ? `${heroA.pose}|${heroA.acting}|${heroA.face.eyes}|${heroA.slotOverride ?? ''}`
        : '';
      if (heroMotionSig && heroMotionSig === lastHeroMotionSig) {
        contiguousHeroMotionSec += beatSpan;
      } else {
        lastHeroMotionSig = heroMotionSig;
        contiguousHeroMotionSec = heroMotionSig ? beatSpan : 0;
      }
      if (contiguousHeroMotionSec > 2.05) {
        pushCheckErr(
          c6Errors,
          `[Check 6] Hero Anti-Static Rule (ep-014+): Hero holds identical pose/acting/expression ("${heroA?.pose}/${heroA?.acting}/${heroA?.face.eyes}") up to "${beat.id}" (${contiguousHeroMotionSec.toFixed(2)}s > 2.00s max).`,
        );
      }
    }

    if (
      !isTestClip &&
      !isHyperDynamicEp &&
      prev &&
      prev.camera === beat.camera &&
      !isClosing4wLock &&
      contiguousCamSpanSec > 2.5
    ) {
      const msg = `[Check 6] Fresh Angle Rule: Consecutive shots "${prev.id}" -> "${beat.id}" hold camera "${beat.camera}" for ${contiguousCamSpanSec.toFixed(2)}s (>2.5s). Cut to a fresh angle.`;
      if (isStrictMotionEp) {
        pushCheckErr(c6Errors, msg);
      } else {
        warnings.push(msg);
      }
    }

    if (
      prev &&
      prev.camera === beat.camera &&
      prev.lighting === beat.lighting &&
      prev.uiOverlay.type === beat.uiOverlay.type &&
      prev.actorStates.hero?.pose === beat.actorStates.hero?.pose &&
      prev.actorStates.hero?.face.eyes === beat.actorStates.hero?.face.eyes &&
      prev.actorStates.hero?.acting === beat.actorStates.hero?.acting
    ) {
      pushCheckErr(
        c6Errors,
        `[Check 6] Zero visual change between "${prev.id}" and "${beat.id}".`,
      );
    }

    if (
      prev &&
      prev.audioFile &&
      beat.audioFile === null &&
      beat.speaker === prev.speaker &&
      beat.subtitle &&
      prev.subtitle &&
      beat.subtitle.trim() === prev.subtitle.trim()
    ) {
      pushCheckErr(
        c1Errors,
        `[Check 1] Duplicate subtitle across split shots "${prev.id}" & "${beat.id}": "${beat.subtitle}".`,
      );
    }

    // --- CHECK 5: UI Spans ---
    if (beat.uiOverlay.type === 'phone_receipt_insert') {
      phoneSpanSec += beatSpan;
      inPhoneSpan = true;
    } else if (inPhoneSpan) {
      if (phoneSpanSec < 2.5) {
        pushCheckErr(
          c5Errors,
          `[Check 5] phone_receipt_insert displayed for ${phoneSpanSec.toFixed(2)}s (<2.5s min).`,
        );
      }
      phoneSpanSec = 0;
      inPhoneSpan = false;
    }

    if (beat.commentPrompt?.trim()) {
      ctaSpanSec += beatSpan;
      inCtaSpan = true;
    } else if (inCtaSpan) {
      if (ctaSpanSec < 1.8) {
        pushCheckErr(
          c5Errors,
          `[Check 5] Closing CTA commentPrompt displayed for ${ctaSpanSec.toFixed(2)}s (<1.8s min).`,
        );
      }
      ctaSpanSec = 0;
      inCtaSpan = false;
    }

    // --- CHECK 2 & 4 & 6: Actor slot validity, spatial anti-clipping distance, mouth lock, & inner_monologue_4th_wall rules ---
    if (isInner4thWallMode) {
      if (beat.speaker === 'narator' || beat.speaker === 'narrator') {
        pushCheckErr(
          c6Errors,
          `[Check 6] deliveryMode="inner_monologue_4th_wall" forbids third-person speaker "${beat.speaker}" on beat "${beat.id}". Use "raka_inner" or "raka_fourth_wall".`,
        );
      }

      const heroState = beat.actorStates.hero;
      const isMumbleInner =
        beat.deliveryType === 'raka_inner' &&
        heroState?.acting === 'mumble_self_talk' &&
        beat.lipSync === true &&
        (heroState.mouthAmplitudeScale ?? 0.52) <= 0.65;
      if (beat.deliveryType === 'raka_inner') {
        if (!isMumbleInner && beat.lipSync !== false) {
          pushCheckErr(
            c6Errors,
            `[Check 6] Beat "${beat.id}" (raka_inner) MUST have lipSync=false (or explicit acting="mumble_self_talk" with mouthAmplitudeScale<=0.65).`,
          );
        }
        if (beat.audioEffect !== 'inner_monologue') {
          pushCheckErr(
            c6Errors,
            `[Check 6] Beat "${beat.id}" (raka_inner) MUST have audioEffect="inner_monologue" active.`,
          );
        }
        if (!isMumbleInner && heroState && heroState.face.mouth === 'auto_lipsync') {
          pushCheckErr(
            c6Errors,
            `[Check 6] Beat "${beat.id}" (raka_inner) MUST keep hero mouth static (not "auto_lipsync").`,
          );
        }
        if (!isMumbleInner && beat.lipSyncEnvelope?.some((v) => v > 0.01)) {
          pushCheckErr(
            c6Errors,
            `[Check 6] Beat "${beat.id}" (raka_inner) has non-zero lipSyncEnvelope values while lipSync=false.`,
          );
        }
      }

      const hasFourthWallActing = Object.values(beat.actorStates).some(
        (a) =>
          a.visible !== false &&
          (a.acting === 'look_at_camera' || a.acting === 'fourth_wall_stare'),
      );
      if (hasFourthWallActing) {
        const logicalId = toLogicalBeatId(beat.id);
        fourthWallLogicalBeats.add(logicalId);
      }

      if (beat.deliveryType === 'raka_fourth_wall' && !hasFourthWallActing) {
        pushCheckErr(
          c6Errors,
          `[Check 6] Beat "${beat.id}" has deliveryType="raka_fourth_wall" without acting "look_at_camera" or "fourth_wall_stare".`,
        );
      }

      if (heroState?.visible !== false && heroState?.acting === 'fourth_wall_stare') {
        const logicalId = toLogicalBeatId(beat.id);
        fourthWallStareSpans.set(
          logicalId,
          (fourthWallStareSpans.get(logicalId) ?? 0) + beatSpan,
        );
        if (beat.speaker === 'hero' && beat.lipSync) {
          warnings.push(
            `Beat "${beat.id}" uses "fourth_wall_stare" while speaking; prefer "look_at_camera" for spoken 4th-wall lines and "fourth_wall_stare" for silent deadpan stares (0.8-1.5s).`,
          );
        }
      }
    } else if (isPureDiegeticMode) {
      if (beat.speaker === 'narator' || beat.speaker === 'narrator') {
        pushCheckErr(
          c6Errors,
          `[Check 6] deliveryMode="pure_diegetic" forbids third-person speaker "${beat.speaker}" on beat "${beat.id}".`,
        );
      }
      if (beat.deliveryType === 'raka_inner' || beat.deliveryType === 'raka_fourth_wall') {
        pushCheckErr(
          c6Errors,
          `[Check 6] deliveryMode="pure_diegetic" forbids "${beat.deliveryType}" on beat "${beat.id}".`,
        );
      }
      const hasFourthWallActing = Object.values(beat.actorStates).some(
        (a) =>
          a.visible !== false &&
          (a.acting === 'look_at_camera' || a.acting === 'fourth_wall_stare' || a.lookAtCamera === true),
      );
      if (hasFourthWallActing) {
        pushCheckErr(
          c6Errors,
          `[Check 6] deliveryMode="pure_diegetic" forbids 4th-wall acting/lookAtCamera on beat "${beat.id}".`,
        );
      }
    }

    // Slot Override Hygiene: WARN if any slotOverride was not reset before a fourth_wall_stare shot
    const isFourthWallStareShot =
      beat.camera.includes('fourth_wall_stare') ||
      beat.camera.includes('fourth_wall_snap') ||
      Object.values(beat.actorStates).some(
        (a) => a.visible !== false && a.acting === 'fourth_wall_stare',
      );
    if (isFourthWallStareShot) {
      for (const [actorId, aState] of Object.entries(beat.actorStates)) {
        if (aState.slotOverride) {
          warnings.push(
            `[Check 4] Slot Override Hygiene: Actor "${actorId}" still has active slotOverride "${aState.slotOverride}" on fourth_wall_stare shot "${beat.id}". Reset with "slotOverride": null.`,
          );
        }
      }
    }

    const activePositions: { actorId: string; slot: string; pos: [number, number, number]; minClearance: number }[] = [];
    const activeSlotMap = new Map<string, string>();
    for (const [actorId, aState] of Object.entries(beat.actorStates)) {
      if (aState.visible === false) continue;

      if (
        (beat.speaker === 'narator' || beat.speaker === null) &&
        aState.face.mouth === 'auto_lipsync'
      ) {
        pushCheckErr(
          c6Errors,
          `[Check 6] Beat "${beat.id}" actor "${actorId}" has mouth="auto_lipsync" during ${beat.speaker ?? 'silence'}.`,
        );
      }

      if (
        aState.pose === 'terkejut_mundur' &&
        (aState.prop !== 'none' || (aState.leftProp && aState.leftProp !== 'none'))
      ) {
        pushCheckErr(
          c4Errors,
          `[Check 4] Anti-Clipping: Beat "${beat.id}" actor "${actorId}" uses "terkejut_mundur" while holding prop.`,
        );
      }

      // Gesture Framing & Prop Guard for expressive hand poses (nunjuk, melambaikan_tangan)
      if (EXPRESSIVE_HAND_POSES.has(aState.pose)) {
        const heldHandProp =
          aState.prop && aState.prop !== 'none'
            ? aState.prop
            : aState.leftProp && aState.leftProp !== 'none'
              ? aState.leftProp
              : null;
        if (heldHandProp) {
          warnings.push(
            `[Check 4] Gesture Framing Guard: Beat "${beat.id}" actor "${actorId}" uses expressive hand pose "${aState.pose}" while still holding hand prop "${heldHandProp}". Release prop ("none") first.`,
          );
        }
        if (beat.camera.endsWith('_tight')) {
          const hasPullbackOverride = Boolean(
            beat.cameraOverride &&
              ((beat.cameraOverride.fov !== undefined && beat.cameraOverride.fov > baseCamCfg.fov) ||
                (beat.cameraOverride.position !== undefined &&
                  dist3D(beat.cameraOverride.position, camCfg.lookAt) >
                    dist3D(baseCamCfg.position, baseCamCfg.lookAt) + 0.15)),
          );
          if (!hasPullbackOverride) {
            warnings.push(
              `[Check 6] Gesture Framing Guard: Beat "${beat.id}" actor "${actorId}" uses expressive pose "${aState.pose}" on tight camera "${beat.camera}" without pullback cameraOverride. Prefer "kosan_door_counterpart_gesture" or widen framing.`,
            );
          }
        }
      }

      const cast = actorMap.get(actorId);
      const effectiveSlot = aState.slotOverride ?? cast?.slot;
      if (effectiveSlot) {
        const occupant = activeSlotMap.get(effectiveSlot);
        if (occupant) {
          pushCheckErr(
            c4Errors,
            `[Check 4] Slot Override Hygiene: Beat "${beat.id}" places multiple active actors ("${occupant}" & "${actorId}") in the same slot "${effectiveSlot}".`,
          );
        } else {
          activeSlotMap.set(effectiveSlot, actorId);
        }
      }
      if (effectiveSlot && manifest) {
        const slotSpec = manifest.character_slots.find((s) => s.slot_id === effectiveSlot);
        if (!slotSpec) {
          pushCheckErr(
            c2Errors,
            `[Check 2] Beat "${beat.id}" actor "${actorId}" slot "${effectiveSlot}" is not registered in stage_manifest "${sceneId}".`,
          );
        } else {
          const tf = resolveSlotTransform(sceneId, effectiveSlot);
          activePositions.push({
            actorId,
            slot: effectiveSlot,
            pos: tf.position,
            minClearance: slotSpec.min_clearance_m,
          });
        }
      }
    }

    // Pairwise actor clearance check (spatial anti-clipping)
    for (let a = 0; a < activePositions.length; a++) {
      for (let b = a + 1; b < activePositions.length; b++) {
        const A = activePositions[a];
        const B = activePositions[b];
        const d = distXZ(A.pos, B.pos);
        const req = Math.max(A.minClearance, B.minClearance);
        if (d < req) {
          pushCheckErr(
            c4Errors,
            `[Check 4] Spatial clipping risk in "${beat.id}": "${A.actorId}"(${A.slot}) & "${B.actorId}"(${B.slot}) distance=${d.toFixed(2)}m (<${req.toFixed(2)}m min).`,
          );
        }
      }
    }

    // Assets existence
    if (beat.speaker && beat.speaker !== 'narator' && !seenActors.has(beat.speaker)) {
      pushCheckErr(c2Errors, `[Check 2] Beat "${beat.id}" references unknown speaker "${beat.speaker}"`);
    }
    if (beat.audioFile) {
      const voPath = path.join(PUBLIC_DIR, beat.audioFile);
      if (!fs.existsSync(voPath)) {
        pushCheckErr(c1Errors, `[Check 1] Beat "${beat.id}" missing audio file: ${voPath}`);
      }
    }
    if (beat.bgmTrack && beat.bgmTrack !== 'none') {
      const beatBgmPath = path.join(PUBLIC_AUDIO_DIR, `${beat.bgmTrack}.wav`);
      if (!fs.existsSync(beatBgmPath)) {
        pushCheckErr(c2Errors, `[Check 2] Beat "${beat.id}" missing BGM override file: ${beatBgmPath}`);
      }
    }
    for (const sfx of beat.sfx) {
      const sfxPath = path.join(PUBLIC_AUDIO_DIR, `${sfx.id}.wav`);
      if (!fs.existsSync(sfxPath)) {
        pushCheckErr(c2Errors, `[Check 2] Beat "${beat.id}" missing SFX file: ${sfxPath}`);
      }
    }

    if (beat.subtitle) {
      const words = beat.subtitle.trim().split(/\s+/).length;
      if (words > 18) {
        warnings.push(`Beat "${beat.id}" subtitle has ${words} words (>18).`);
      }
    }
  }

  if (inPhoneSpan && phoneSpanSec < 2.5) {
    pushCheckErr(
      c5Errors,
      `[Check 5] phone_receipt_insert displayed for ${phoneSpanSec.toFixed(2)}s (<2.5s min).`,
    );
  }
  if (inCtaSpan && ctaSpanSec < 1.8) {
    pushCheckErr(
      c5Errors,
      `[Check 5] Closing CTA commentPrompt displayed for ${ctaSpanSec.toFixed(2)}s (<1.8s min).`,
    );
  }

  // --- CHECK 3: Story Prop Binding Check ---
  if (audioManifest) {
    const fullText = audioManifest.beats.map((b) => b.text.toLowerCase()).join(' ');
    const allEpisodeProps = new Set<string>();
    let hasDonationJar = false;
    let hasParkingSign = false;
    let hasDoorOpening = false;
    for (const b of timeline.beats) {
      for (const p of collectBeatProps(b)) allEpisodeProps.add(p);
      if (b.stageState?.donationJar) hasDonationJar = true;
      if (b.stageState?.parkingSignVisible) hasParkingSign = true;
      if (b.stageState?.doorState === 'opening' || b.stageState?.doorState === 'open') {
        hasDoorOpening = true;
      }
    }

    if (/(dua ribu|2000|2\.000|kembalian)/.test(fullText) && !allEpisodeProps.has('uang_2000') && !allEpisodeProps.has('uang_tunai')) {
      pushCheckErr(c3Errors, '[Check 3] Script mentions Rp2.000/kembalian but "uang_2000" prop is never bound.');
    }
    if (/donasi/.test(fullText) && !hasDonationJar && !allEpisodeProps.has('toples_donasi')) {
      pushCheckErr(c3Errors, '[Check 3] Script mentions "donasi" but donationJar / "toples_donasi" is never bound.');
    }
    if (/dompet/.test(fullText) && !allEpisodeProps.has('dompet') && !allEpisodeProps.has('dompet_kosong')) {
      pushCheckErr(c3Errors, '[Check 3] Script mentions "dompet" but dompet/dompet_kosong prop is never bound.');
    }
    const usesOutdoor = timeline.beats.some((b) => (b.scene ?? timeline.scene) === 'luar_minimarket');
    if (usesOutdoor && !hasDoorOpening) {
      warnings.push('[Check 3] Transition to outdoor scene without animated doorState ("opening"/"open").');
    }
    if ((/mundur terus|parkir/.test(fullText) && usesOutdoor) && (!hasParkingSign || !allEpisodeProps.has('peluit_parkir'))) {
      pushCheckErr(c3Errors, '[Check 3] Outdoor parking twist requires "parkingSignVisible: true" and "peluit_parkir" bound.');
    }
    if (usesOutdoor && hasParkingSign && !allEpisodeProps.has('kantong_belanja') && !allEpisodeProps.has('kantong_belanja_kecil') && !allEpisodeProps.has('kunci_dan_kantong')) {
      pushCheckErr(c3Errors, '[Check 3] Exiting minimarket after purchase requires shopping bag prop ("kantong_belanja_kecil" or "kunci_dan_kantong").');
    }

    if (!isTestClip) {
      const usesWarteg = timeline.beats.some((b) => (b.scene ?? timeline.scene) === 'stage_warteg');
      const hasCashOnlySign = timeline.beats.some((b) => b.stageState?.cashOnlySign === true);
      if (usesWarteg && hasCashOnlySign && !/(cash|tunai|qris|transfer)/i.test(fullText)) {
        pushCheckErr(
          c3Errors,
          '[Check 3] Strict Prop Relevance: "cashOnlySign: true" is active on stage_warteg even though script does not discuss cash-only/QRIS.',
        );
      }

      // What You Say = What We See + Setup Eksplisit checks
      let seenBaselinePrice = false;
      const hasEpisodePlate = timeline.beats.some((tb) => {
        const tp = collectBeatProps(tb);
        return tp.has('piring_nasi_lauk') || tp.has('piring_nasi_kosong');
      });
      for (const b of timeline.beats) {
        const bText = (b.subtitle ?? '').toLowerCase();
        const bScene: SceneId = b.scene ?? timeline.scene;
        const bProps = collectBeatProps(b);
        const hasBeatPlate = bProps.has('piring_nasi_lauk') || bProps.has('piring_nasi_kosong');
        if (bScene === 'stage_warteg') {
          if (
            (/piring/.test(bText) && !hasBeatPlate) ||
            (/(nasi|ayam|orek|lauk)/.test(bText) && !hasBeatPlate && !hasEpisodePlate)
          ) {
            pushCheckErr(
              c3Errors,
              `[Check 3] Anti-Halusinasi (What You Say = What We See): Beat "${b.id}" mentions food/plate ("${b.subtitle}") without "piring_nasi_lauk" bound.`,
            );
          }
          if (/es teh/.test(bText) && !bProps.has('es_teh_manis')) {
            pushCheckErr(
              c3Errors,
              `[Check 3] Anti-Halusinasi (What You Say = What We See): Beat "${b.id}" mentions "es teh" without "es_teh_manis" bound.`,
            );
          }
          if (/kerupuk/.test(bText) && !bProps.has('toples_kerupuk')) {
            pushCheckErr(
              c3Errors,
              `[Check 3] Anti-Halusinasi (What You Say = What We See): Beat "${b.id}" mentions "kerupuk" without "toples_kerupuk" bound.`,
            );
          }
        }
        if (bScene === 'stage_kosan') {
          if (/(cup mie|mie instan)/.test(bText) && !bProps.has('cup_mie_instan')) {
            warnings.push(
              `[Check 3] Object-on-Screen Guard: Beat "${b.id}" mentions "cup mie" ("${b.subtitle}") without "cup_mie_instan" present on desk/hand in that shot.`,
            );
          }
          if (
            b.camera === 'kosan_wall_door_silence' &&
            b.actorStates.hero?.acting &&
            ['listen_side_wall', 'sigh_heavy', 'head_shake_doubt', 'realization_turn_door'].includes(b.actorStates.hero.acting)
          ) {
            warnings.push(
              `[Check 6] Cutaway Acting Guard: Beat "${b.id}" sets hero acting="${b.actorStates.hero.acting}" on pure door cutaway "kosan_wall_door_silence" where hero is off-screen. Split shot to show hero.`,
            );
          }
          if (b.camera === 'kosan_ots_desk_screen' && b.stageState?.monitorScreen) {
            warnings.push(
              `[Check 6] Monitor Readability Guard: Beat "${b.id}" uses "kosan_ots_desk_screen" which can be occluded by Raka's chibi head in 9:16. Prefer "kosan_monitor_screen_clean".`,
            );
          }
        }
        if (/(buka dompet|cek dompet|cek uang|uang pas)/.test(bText) && TIGHT_HEAD_CAMERAS.has(b.camera)) {
          pushCheckErr(
            c3Errors,
            `[Check 3] Anti-Halusinasi (What You Say = What We See): Beat "${b.id}" references hand/table prop action ("${b.subtitle}") on tight head camera "${b.camera}".`,
          );
        }
        if (
          /(beda .* ribu|lebih mahal|harusnya\b.*(ribu|rp\b|\d+k|bayar|harga|total|kembalian))/i.test(
            bText,
          ) &&
          !seenBaselinePrice
        ) {
          pushCheckErr(
            c6Errors,
            `[Check 6] Anti-Halusinasi (Setup Eksplisit): Beat "${b.id}" compares price ("${b.subtitle}") before any earlier beat stated a baseline price.`,
          );
        }
        if (/(ribu|rp\s*\d+)/.test(bText)) {
          seenBaselinePrice = true;
        }
      }
    }
  }

  // Screen-Keyword Proof (WARN): if VO/subtitle mentions chat/pesan/grup/pengumuman/notifikasi on stage_kosan (non-v5), require monitorScreen + screen-facing shot
  if (!isTestClip && !isV5Ep) {
    const usesKosan = timeline.beats.some((b) => (b.scene ?? timeline.scene) === 'stage_kosan');
    if (usesKosan) {
      const combinedVoSubText = [
        ...(audioManifest?.beats.map((b) => b.text) ?? []),
        ...timeline.beats.map((b) => b.subtitle ?? ''),
      ].join(' ');
      if (SCREEN_KEYWORD_REGEX.test(combinedVoSubText)) {
        const hasMonitorScreen = timeline.beats.some((b) => Boolean(b.stageState?.monitorScreen));
        const hasScreenCamera = timeline.beats.some((b) => MONITOR_TEXT_CAMERAS.has(b.camera));
        if (!hasMonitorScreen) {
          warnings.push(
            '[Check 3] Screen-Keyword Proof: VO/subtitle mentions chat/pesan/grup/pengumuman/notifikasi, but "stageState.monitorScreen" is never populated.',
          );
        }
        if (!hasScreenCamera) {
          warnings.push(
            '[Check 3] Screen-Keyword Proof: VO/subtitle mentions chat/pesan/grup/pengumuman/notifikasi, but no shot aims at the monitor screen (e.g. "kosan_monitor_screen_clean" + "focus_monitor").',
          );
        }
      }
    }
  }

  // Variation Budget, 4th-Wall Budget & Duration Sweet Spot
  if (isInner4thWallMode) {
    if (!isV7Ep && fourthWallLogicalBeats.size === 0) {
      pushCheckErr(
        c6Errors,
        '[Check 6] deliveryMode="inner_monologue_4th_wall" requires 1-2 beats triggering "look_at_camera" or "fourth_wall_stare" (found 0).',
      );
    } else if (fourthWallLogicalBeats.size > 2) {
      pushCheckErr(
        c6Errors,
        `[Check 6] deliveryMode="inner_monologue_4th_wall" limits 4th-wall breaks to 1-2 beats max (found ${fourthWallLogicalBeats.size}: ${[...fourthWallLogicalBeats].join(', ')}).`,
      );
    }

    for (const [stareBeatId, spanSec] of fourthWallStareSpans.entries()) {
      const hasClosingCta = timeline.beats.some(
        (b) => toLogicalBeatId(b.id) === stareBeatId && (b.tags ?? []).includes('closing_cta'),
      );
      const maxRecommended = hasClosingCta ? 2.25 : 1.65;
      if (spanSec < 0.75 || spanSec > maxRecommended) {
        warnings.push(
          `Beat "${stareBeatId}" fourth_wall_stare lasts ${spanSec.toFixed(2)}s (recommended 0.8-${hasClosingCta ? '2.2' : '1.5'}s).`,
        );
      }
    }

    // Directing Guardrail 1: Anti Ping-Pong Camera (same speaker A -> B -> A)
    for (let idx = 0; idx + 2 < timeline.beats.length; idx++) {
      const bA = timeline.beats[idx];
      const bB = timeline.beats[idx + 1];
      const bC = timeline.beats[idx + 2];
      if (
        bA.camera === bC.camera &&
        bA.camera !== bB.camera &&
        bA.speaker &&
        bA.speaker === bB.speaker &&
        bB.speaker === bC.speaker
      ) {
        warnings.push(
          `[Check 6] Anti Ping-Pong Camera: "${bA.id} -> ${bB.id} -> ${bC.id}" alternates "${bA.camera} -> ${bB.camera} -> ${bC.camera}" on the same speaker.`,
        );
      }
    }

    // Directing Guardrail 2: 4th Wall Lock (closing 4th-wall sequence locked to 1 camera; supports bookend b01 hooks)
    const isFourthWallBeat = (b: Timeline['beats'][number]) =>
      b.deliveryType === 'raka_fourth_wall' ||
      b.actorStates.hero?.acting === 'fourth_wall_stare' ||
      b.actorStates.hero?.acting === 'look_at_camera';
    let closing4wStartIdx = timeline.beats.length;
    while (closing4wStartIdx > 0 && isFourthWallBeat(timeline.beats[closing4wStartIdx - 1])) {
      closing4wStartIdx--;
    }
    if (!isHyperDynamicEp && closing4wStartIdx < timeline.beats.length) {
      const closingBeats = timeline.beats.slice(closing4wStartIdx);
      const closingCameras = new Set(closingBeats.map((b) => b.camera));
      if (closingCameras.size > 1) {
        warnings.push(
          `[Check 6] 4th Wall Lock: Ending 4th-wall sequence (${closingBeats.map((b) => b.id).join(', ')}) switches cameras (${[...closingCameras].join(' -> ')}). Lock to 1 camera until the end.`,
        );
      }
    }

    // Directing Guardrail 3: Reaction Timing (delayed panic/shock reaction > 0.3s)
    for (let idx = 0; idx + 1 < timeline.beats.length; idx++) {
      const curr = timeline.beats[idx];
      const next = timeline.beats[idx + 1];
      const nextIsPanic =
        next.lighting === 'panic_peak' ||
        next.actorStates.hero?.acting === 'micro_tremble' ||
        next.actorStates.hero?.acting === 'shock_recoil' ||
        next.actorStates.hero?.face.eyes === 'shocked_dots';
      if (nextIsPanic && (curr.tags ?? []).includes('false_relief') && curr.postPauseSec > 0.3) {
        warnings.push(
          `[Check 6] Reaction Timing: False-relief beat "${curr.id}" has postPauseSec=${curr.postPauseSec.toFixed(2)}s (>0.30s) before panic reaction "${next.id}".`,
        );
      }
      if (nextIsPanic && curr.speaker !== 'hero' && curr.postPauseSec > 0.3) {
        warnings.push(
          `[Check 6] Reaction Timing: Beat "${curr.id}" has postPauseSec=${curr.postPauseSec.toFixed(2)}s (>0.30s) before hero panic "${next.id}".`,
        );
      }
    }
  }

  if (isV5Ep) {
    if (timeline.actors.length < 2) {
      pushCheckErr(
        c6Errors,
        `[Check 6] v5.0 Mandatory Social Conflict (ep-015+): Found only ${timeline.actors.length} actor(s). Every episode requires >= 2 physical characters in the room (stop solo monologue episodes).`,
      );
    }
    if (counterpartSpokenBeats < 2) {
      pushCheckErr(
        c6Errors,
        `[Check 6] v5.0 Mandatory Social Conflict (ep-015+): Counterpart spoke in only ${counterpartSpokenBeats} beat(s) (minimum 2 active dialogue beats required for tektokan & skakmat).`,
      );
    }
    if (totalDurationSec > 0) {
      const faceRatio = faceInteractionSec / totalDurationSec;
      if (faceRatio < 0.8) {
        pushCheckErr(
          c6Errors,
          `[Check 6] v5.0 Face-Interaction-Prop First (ep-015+): Character/interaction screen time is ${(faceRatio * 100).toFixed(1)}% (<80% minimum). Cut excess static prop/cutaway time.`,
        );
      }
    }
  }

  if (!isTestClip && timeline.beats.length >= 4) {
    const minUniqueCams = isStory60s ? 9 : isV5Ep ? 6 : 7;
    if (isStrictMotionEp && uniqueCameras.size < minUniqueCams && timeline.beats.length >= 8) {
      pushCheckErr(
        c6Errors,
        `[Check 6] Fresh Angle Budget: Only ${uniqueCameras.size} distinct camera preset(s) used (minimum ${minUniqueCams} required for ep-012+; target 8-12).`,
      );
    } else if (uniqueCameras.size < 3) {
      warnings.push(
        `Low camera variety: only ${uniqueCameras.size} distinct camera preset(s). Target >= ${minUniqueCams}.`,
      );
    }

    const isLongEp = isStory60s || isV7Ep || totalDurationSec >= 40;
    const maxReuseErr = isLongEp ? 5 : 3;
    const maxReuseWarn = isLongEp ? 4 : 2;
    for (const [camId, count] of cameraUseCounts.entries()) {
      if (count > maxReuseErr) {
        const msg = `[Check 6] Fresh Angle Rule: Camera "${camId}" is reused ${count} times (max ${maxReuseWarn}-${maxReuseErr} per episode). Switch to a fresh angle or camera variant.`;
        if (isStrictMotionEp) {
          pushCheckErr(c6Errors, msg);
        } else {
          warnings.push(msg);
        }
      } else if (isStrictMotionEp && count > maxReuseWarn) {
        warnings.push(
          `[Check 6] Fresh Angle Rule: Camera "${camId}" is reused ${count} times (recommended max ${maxReuseWarn} per episode).`,
        );
      }
    }
  }
  if (!isTestClip && !hasSilencePause) {
    warnings.push('No explicit silence/comedic pause beat detected.');
  }
  if (isTestClip) {
    if (totalDurationSec < 2.5 || totalDurationSec > 8.0) {
      pushCheckErr(
        c5Errors,
        `[Check 5] Test clip duration ${totalDurationSec.toFixed(1)}s out of 2.5-8.0s verification envelope.`,
      );
    }
  } else if (isStory60s) {
    if (isV5Ep) {
      pushCheckErr(
        c5Errors,
        `[Check 5] v5.0 Warteg DNA (ep-015+): clipType="story_60s" is retired. Use punchy 22-30s (hard max 35s) comedy format.`,
      );
    } else if (totalDurationSec < 45 || totalDurationSec > 68) {
      pushCheckErr(
        c5Errors,
        `[Check 5] Story 60s duration ${totalDurationSec.toFixed(1)}s out of hard 45-68s envelope.`,
      );
    } else if (totalDurationSec < 52 || totalDurationSec > 62) {
      warnings.push(`Story 60s duration ${totalDurationSec.toFixed(1)}s outside 52-62s sweet spot.`);
    }
  } else if (isV72Ep) {
    if (totalDurationSec < 42 || totalDurationSec > 65) {
      pushCheckErr(
        c5Errors,
        `[Check 5] v7.2 Tight Deadpan Story (ep-021+) duration ${totalDurationSec.toFixed(1)}s out of hard 42-65s envelope (sweet spot 48-56s).`,
      );
    } else if (totalDurationSec < 45 || totalDurationSec > 60) {
      warnings.push(
        `v7.2 Duration ${totalDurationSec.toFixed(1)}s outside 45-60s target range (sweet spot 48-56s).`,
      );
    }
    if (firstCounterpartStartSec === null || firstCounterpartStartSec > 16) {
      pushCheckErr(
        c6Errors,
        `[Check 6] v7.2 Early Social Hook (ep-021+): First counterpart dialogue starts at ${firstCounterpartStartSec === null ? 'NEVER' : `${firstCounterpartStartSec.toFixed(1)}s`} (>16s max). Introduce counterpart interaction within 6-10s.`,
      );
    } else if (firstCounterpartStartSec > 10) {
      warnings.push(
        `[Check 6] v7.2 Early Social Hook (ep-021+): First counterpart dialogue starts at ${firstCounterpartStartSec.toFixed(1)}s (recommended <= 8-10s).`,
      );
    }
    if (firstTwistStartSec !== null) {
      if (firstTwistStartSec > 45) {
        warnings.push(
          `[Check 6] v7.2 Twist Timing (ep-021+): Primary twist lands late at ${firstTwistStartSec.toFixed(1)}s (target 30-40s to maximize APV).`,
        );
      }
      const postTwistSec = totalDurationSec - firstTwistStartSec;
      if (postTwistSec > 20) {
        warnings.push(
          `[Check 6] v7.2 Tight Ending (ep-021+): Post-twist section lasts ${postTwistSec.toFixed(1)}s (>20s; target 10-14s including closing hold).`,
        );
      }
    }
  } else if (isV7Ep) {
    if (totalDurationSec < 40 || totalDurationSec > 95) {
      pushCheckErr(
        c5Errors,
        `[Check 5] v7.0 Deadpan VO + Dialog duration ${totalDurationSec.toFixed(1)}s out of hard 40-95s envelope.`,
      );
    } else if (totalDurationSec < 45 || totalDurationSec > 90) {
      warnings.push(`v7.0 Duration ${totalDurationSec.toFixed(1)}s outside 45-90s target range.`);
    }
  } else if (isV5Ep) {
    if (totalDurationSec < 18 || totalDurationSec > 35) {
      pushCheckErr(
        c5Errors,
        `[Check 5] v5.0 Duration ${totalDurationSec.toFixed(1)}s out of hard 18-35s Shorts envelope.`,
      );
    } else if (totalDurationSec < 22 || totalDurationSec > 30) {
      warnings.push(`v5.0 Duration ${totalDurationSec.toFixed(1)}s outside 22-30s sweet spot.`);
    }
  } else if (isHyperDynamicEp) {
    if (totalDurationSec < 15 || totalDurationSec > 45) {
      pushCheckErr(
        c5Errors,
        `[Check 5] Duration ${totalDurationSec.toFixed(1)}s out of hard 15-45s ep-014+ envelope.`,
      );
    } else if (totalDurationSec < 30 || totalDurationSec > 45) {
      warnings.push(`Duration ${totalDurationSec.toFixed(1)}s outside 30-45s target envelope.`);
    }
  } else if (totalDurationSec < 15 || totalDurationSec > 35) {
    pushCheckErr(c5Errors, `[Check 5] Duration ${totalDurationSec.toFixed(1)}s out of hard 15-35s Shorts envelope.`);
  } else if (totalDurationSec < 18 || totalDurationSec > 28) {
    warnings.push(`Duration ${totalDurationSec.toFixed(1)}s outside 18-28s sweet spot.`);
  }

  const checks: QaCheckResult[] = [
    {
      id: 1,
      name: 'Verbatim Audio-Subtitle Check',
      ok: c1Errors.length === 0,
      details: c1Errors.length === 0 ? '100% verbatim TTS match across all beats' : `${c1Errors.length} error(s)`,
    },
    {
      id: 2,
      name: 'Manifest Integrity Check',
      ok: c2Errors.length === 0,
      details: c2Errors.length === 0 ? `All slots, cameras, anchors & moods valid in stage_manifest` : `${c2Errors.length} error(s)`,
    },
    {
      id: 3,
      name: 'Story Prop Binding Check',
      ok: c3Errors.length === 0,
      details: c3Errors.length === 0 ? 'All key story props bound to script beats' : `${c3Errors.length} error(s)`,
    },
    {
      id: 4,
      name: 'Spatial & Anti-Clipping Check',
      ok: c4Errors.length === 0,
      details: c4Errors.length === 0 ? 'Clear actor spacing & grounded surface heights' : `${c4Errors.length} error(s)`,
    },
    {
      id: 5,
      name: 'UI Safe Zone & CTA Check',
      ok: c5Errors.length === 0,
      details: c5Errors.length === 0 ? `subtitleBottom=${THEME.safeZone.subtitleBottom}px, top=${THEME.safeZone.top}px, CTA>=1.8s` : `${c5Errors.length} error(s)`,
    },
    {
      id: 6,
      name: 'Motion & Lighting Hygiene Check',
      ok: c6Errors.length === 0,
      details:
        c6Errors.length === 0
          ? isInner4thWallMode
            ? `Zero camera shake, 0.40s mood transitions, inner_monologue_4th_wall (${fourthWallLogicalBeats.size} 4th-wall beat)`
            : isPureDiegeticMode
              ? 'Zero camera shake, 0.40s mood transitions, pure_diegetic (0 inner, 0 4th-wall)'
              : 'Zero camera shake, 0.40s mood transitions, clean mouth locks'
          : `${c6Errors.length} error(s)`,
    },
  ];

  // Ensure default manifest check helper is referenced
  void getStageManifest(timeline.scene);

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    checks,
    totalDurationSec: Number(totalDurationSec.toFixed(2)),
    uniqueCameras: uniqueCameras.size,
  };
}

export function validateEpisodeFile(episodeId: string): ValidationReport {
  const timelinePath = path.join(episodeDir(episodeId), 'timeline.json');
  if (!fs.existsSync(timelinePath)) {
    throw new Error(`Missing ${timelinePath}. Run "npm run ep:compile -- ${episodeId}" first.`);
  }

  const raw = JSON.parse(fs.readFileSync(timelinePath, 'utf-8'));
  const parsed = TimelineSchema.safeParse(raw);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('\n  - ');
    throw new Error(`Zod Schema Validation FAILED:\n  - ${issues}`);
  }

  const manifestPath = path.join(episodeAudioDir(episodeId), 'audio_manifest.json');
  const audioManifest = fs.existsSync(manifestPath)
    ? AudioManifestSchema.parse(JSON.parse(fs.readFileSync(manifestPath, 'utf-8')))
    : undefined;

  return validateTimelineObject(parsed.data, audioManifest);
}

export function printQaReport(episodeId: string, report: ValidationReport): void {
  console.log(
    `[QA Linter] "${episodeId}" — ${report.totalDurationSec}s, ${report.uniqueCameras} camera presets.`,
  );
  for (const c of report.checks) {
    console.log(`  [${c.ok ? 'PASS' : 'FAIL'}] ${c.id}. ${c.name}: ${c.details}`);
  }
  for (const w of report.warnings) console.warn(`  [WARN] ${w}`);
  for (const e of report.errors) console.error(`  [FAIL] ${e}`);
}

if (process.argv[1]?.includes('validate')) {
  const episodeId = process.argv.slice(2).find((a) => !a.startsWith('--'));
  if (!episodeId) {
    console.error('Usage: npm run ep:validate -- <episodeId>');
    process.exit(1);
  }
  try {
    const report = validateEpisodeFile(episodeId);
    printQaReport(episodeId, report);
    if (!report.ok) {
      console.error('[QA Linter] Validation FAILED.');
      process.exit(1);
    }
    console.log('[QA Linter] ALL 6 CHECKS PASS.');
  } catch (err) {
    console.error(`[QA Linter] ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}
