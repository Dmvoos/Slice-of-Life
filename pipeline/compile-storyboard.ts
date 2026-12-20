import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  AudioManifestSchema,
  TimelineSchema,
  type ActingId,
  type ActorBeatState,
  type ActorCast,
  type BasePostureId,
  type BeatTag,
  type BgmId,
  type CameraPresetId,
  type LightingPresetId,
  type PoseId,
  type SceneId,
  type SfxTrigger,
  type StageState,
  type TimelineBeat,
} from '../engine/schema/timeline.schema';
import {
  getSlotDefaultPosture,
  resolveCameraRoleToPreset,
} from '../engine/three/sets/stageManifest';
import { evaluateAbtGate } from './abt-gate';
import { episodeAudioDir, episodeDir } from './paths';
import {
  StoryboardSchema,
  type ActorPatch,
  type ShotPatch,
  type StageStatePatch,
  type StoryboardBeatSpec,
} from './storyboard.schema';

const DEFAULT_ACTOR_STATE: ActorBeatState = {
  pose: 'idle',
  prop: 'none',
  leftProp: 'none',
  phoneGlowFace: false,
  face: {
    eyes: 'neutral',
    brows: 'neutral',
    mouth: 'closed_neutral',
    fx: 'none',
  },
  lookAtCamera: false,
  visible: true,
};

function inferActingFromState(pose: PoseId, lighting: LightingPresetId, eyes: string, prop: string): ActingId | undefined {
  if (pose === 'cek_saku_kosong') return 'check_pocket';
  if (pose === 'dilema_tegang' || pose === 'panik_pegang_hp') return 'micro_tremble';
  if (pose === 'pegang_dompet' && prop === 'dompet_kosong') return 'open_empty_wallet';
  if (pose === 'sopan_buru_buru') return 'nod_awkward';
  if (lighting === 'comedic_freeze' || lighting === 'freeze_awkward') return 'comedic_freeze';
  if (eyes === 'side_eye_left' || eyes === 'side_eye_right') return 'glance_side';
  return undefined;
}

function inferPostureFromState(
  scene: SceneId,
  castSlot: ActorCast['slot'],
  patch: ActorPatch | undefined,
  prev: ActorBeatState,
  pose: PoseId,
  clearSlotOverride: boolean,
): BasePostureId {
  if (patch?.posture) return patch.posture;
  if (pose === 'jalan' || patch?.walkFromSlot) return 'walking';
  if (pose === 'duduk_cukur' || pose === 'duduk_kaku_cukur') return 'sitting';
  const effectiveSlot =
    patch?.slotOverride === null
      ? castSlot
      : patch?.slotOverride ?? (!clearSlotOverride ? prev.slotOverride : undefined) ?? castSlot;
  return getSlotDefaultPosture(scene, effectiveSlot);
}

function mergeActorState(
  prev: ActorBeatState,
  patch: ActorPatch | undefined,
  clearSlotOverride: boolean,
  scene: SceneId,
  castSlot: ActorCast['slot'],
  lighting: LightingPresetId,
): ActorBeatState {
  const pose = patch?.pose ?? prev.pose;
  const prop = patch?.prop ?? prev.prop;
  const eyes = patch?.face?.eyes ?? prev.face.eyes;
  const posture = inferPostureFromState(scene, castSlot, patch, prev, pose, clearSlotOverride);
  const acting =
    patch?.acting !== undefined
      ? patch.acting
      : inferActingFromState(pose, lighting, eyes, prop);

  const lookAtCamera =
    patch?.lookAtCamera !== undefined
      ? patch.lookAtCamera
      : acting === 'look_at_camera' || acting === 'fourth_wall_stare'
        ? true
        : patch?.acting === 'none'
          ? false
          : prev.lookAtCamera;

  const isExplicitFourthWallStare = patch?.acting === 'fourth_wall_stare';
  const defaultEyes =
    patch?.face?.eyes ?? (isExplicitFourthWallStare ? 'deadpan' : prev.face.eyes);
  const defaultBrows =
    patch?.face?.brows ?? (isExplicitFourthWallStare ? 'flat' : prev.face.brows);

  const next: ActorBeatState = {
    pose,
    posture,
    ...(acting ? { acting } : {}),
    prop,
    leftProp: patch?.leftProp ?? prev.leftProp ?? 'none',
    phoneGlowFace: patch?.phoneGlowFace ?? prev.phoneGlowFace ?? false,
    face: {
      eyes: defaultEyes,
      brows: defaultBrows,
      mouth: patch?.face?.mouth ?? prev.face.mouth,
      fx: patch?.face?.fx ?? prev.face.fx,
      ...(patch?.face?.autoBlink !== undefined
        ? { autoBlink: patch.face.autoBlink }
        : prev.face.autoBlink !== undefined
          ? { autoBlink: prev.face.autoBlink }
          : {}),
    },
    lookAtCamera,
    ...(patch?.headPitchRad !== undefined ? { headPitchRad: patch.headPitchRad } : {}),
    ...(patch?.headYawRad !== undefined ? { headYawRad: patch.headYawRad } : {}),
    ...(patch?.mouthAmplitudeScale !== undefined
      ? { mouthAmplitudeScale: patch.mouthAmplitudeScale }
      : prev.mouthAmplitudeScale !== undefined && acting === 'mumble_self_talk'
        ? { mouthAmplitudeScale: prev.mouthAmplitudeScale }
        : {}),
    visible: patch?.visible ?? prev.visible,
    walkFromSlot: patch?.walkFromSlot, // One-shot trigger: never inherited automatically
    ...(patch?.hairStyle ?? prev.hairStyle
      ? { hairStyle: patch?.hairStyle ?? prev.hairStyle }
      : {}),
  };

  if (patch?.slotOverride === null) {
    // explicitly cleared
  } else if (patch?.slotOverride !== undefined) {
    next.slotOverride = patch.slotOverride;
  } else if (!clearSlotOverride && prev.slotOverride) {
    next.slotOverride = prev.slotOverride;
  }

  return next;
}

function inheritStageState(prev: StageState | undefined): StageState | undefined {
  if (!prev) return undefined;
  return {
    ...prev,
    scannerActive: false, // Reset one-shot laser scan unless re-enabled
    surfaceProps: prev.surfaceProps?.map((sp) => ({
      ...sp,
      anim: 'none', // Strip entrance animation so items don't re-pop on next shot
    })),
  };
}

function mergeStageState(
  prev: StageState | undefined,
  patch: StageStatePatch | null | undefined,
  clearSceneProps = false,
): StageState | undefined {
  if (patch === null) return undefined;
  const inherited = clearSceneProps ? undefined : inheritStageState(prev);
  if (patch === undefined) return inherited;
  return {
    ...(inherited ?? {}),
    ...patch,
  };
}

function resolveShotDurations(totalDurationSec: number, shots: ShotPatch[]): number[] {
  if (shots.length === 1) return [Number(totalDurationSec.toFixed(3))];

  const durations: (number | null)[] = shots.map((s) => {
    if (s.durationSec !== undefined) return s.durationSec;
    if (s.ratio !== undefined) return totalDurationSec * s.ratio;
    return null;
  });

  const fixedSum = durations.reduce<number>((acc, d) => acc + (d ?? 0), 0);
  const unallocatedCount = durations.filter((d) => d === null).length;

  if (unallocatedCount > 0) {
    const remaining = Math.max(0.2 * unallocatedCount, totalDurationSec - fixedSum);
    const each = remaining / unallocatedCount;
    for (let i = 0; i < durations.length; i++) {
      if (durations[i] === null) durations[i] = each;
    }
  }

  // Clamp & adjust final shot so sum matches totalDurationSec cleanly
  const out = durations.map((d) => Number(Math.max(0.2, d ?? 0.2).toFixed(3)));
  const prefixSum = out.slice(0, -1).reduce((a, b) => a + b, 0);
  const lastDur = Math.max(0.2, Number((totalDurationSec - prefixSum).toFixed(3)));
  out[out.length - 1] = lastDur;
  return out;
}

function trimShotSilence(
  durationSec: number,
  tags: BeatTag[],
  isClosingCta: boolean,
  label: string,
): number {
  if (isClosingCta || tags.includes('false_relief')) return durationSec;
  const hasTimingTag = tags.includes('comedic_timing') || tags.includes('dramatic_pause');
  if (!hasTimingTag && durationSec > 0.4) {
    console.log(
      `[Compiler:ZeroDeadAir] trim_shot(${label}): ${durationSec.toFixed(2)}s -> 0.40s (silence > 0.4s without comedic_timing/dramatic_pause).`,
    );
    return 0.4;
  }
  if (hasTimingTag && durationSec > 0.8) {
    console.log(
      `[Compiler:ZeroDeadAir] trim_shot(${label}): ${durationSec.toFixed(2)}s -> 0.80s (dramatic_pause/comedic_timing max 0.8s).`,
    );
    return 0.8;
  }
  return durationSec;
}

function withJCutSfx(
  existingSfx: SfxTrigger[] | undefined,
  triggerId: SfxTrigger['id'] = 'error_beep',
  volume = 0.72,
): SfxTrigger[] {
  const list = [...(existingSfx ?? [])];
  const hasJCut = list.some((s) => s.atOffsetSec <= -0.15 && s.atOffsetSec >= -0.3);
  if (!hasJCut) {
    list.unshift({ id: triggerId, atOffsetSec: -0.2, volume });
  }
  return list;
}

function buildSubShotsForBeat(
  sbBeat: StoryboardBeatSpec,
  manifestTags: BeatTag[] | undefined,
  manifestDurationSec: number,
  manifestText: string,
  manifestSubtitle: string | undefined,
  currentScene: SceneId,
  currentCamera: CameraPresetId,
  currentLighting: LightingPresetId,
): { subSpecs: ShotPatch[]; durations: number[]; twistExtraSec: number } {
  const combinedTags = Array.from(new Set([...(manifestTags ?? []), ...(sbBeat.tags ?? [])]));
  const isPreSplitPayoff =
    combinedTags.includes('visual_payoff') && !combinedTags.includes('false_relief');
  const isTwistBeat =
    !isPreSplitPayoff && (combinedTags.includes('plot_twist') || combinedTags.includes('irony'));

  if (sbBeat.shots && sbBeat.shots.length >= 2) {
    const subSpecs = sbBeat.shots.map((s) => ({ ...s, tags: s.tags ? [...s.tags] : undefined }));
    if (isTwistBeat) {
      const firstTags = new Set([...(subSpecs[0].tags ?? []), 'false_relief']);
      subSpecs[0].tags = Array.from(firstTags) as BeatTag[];
      if (subSpecs[0].durationSec !== undefined) {
        subSpecs[0].durationSec = Number(
          Math.min(1.0, Math.max(0.8, subSpecs[0].durationSec)).toFixed(3),
        );
      } else {
        subSpecs[0].durationSec = sbBeat.twistBeat?.reliefDurationSec ?? 0.85;
      }

      const payoffIdx = 1;
      const payoffTags = new Set([...(subSpecs[payoffIdx].tags ?? []), ...combinedTags, 'visual_payoff']);
      subSpecs[payoffIdx].tags = Array.from(payoffTags) as BeatTag[];
      subSpecs[payoffIdx].transition =
        subSpecs[payoffIdx].transition ?? sbBeat.twistBeat?.payoffTransition ?? 'whip_pan';
      subSpecs[payoffIdx].sfx = withJCutSfx(
        subSpecs[payoffIdx].sfx,
        sbBeat.twistBeat?.triggerSfx ?? 'error_beep',
        sbBeat.twistBeat?.triggerSfxVolume ?? 0.72,
      );
      // Strip plot_twist/irony from trailing follow-up shots (idx >= 2) so validator does not expect a second twist split
      for (let k = 2; k < subSpecs.length; k++) {
        if (subSpecs[k].tags) {
          subSpecs[k].tags = subSpecs[k].tags!.filter((t) => t !== 'plot_twist' && t !== 'irony');
        }
      }
    }
    const durations = resolveShotDurations(manifestDurationSec, subSpecs);
    return { subSpecs, durations, twistExtraSec: 0 };
  }

  if (isTwistBeat) {
    const baseShot: ShotPatch = sbBeat.shots?.[0] ?? sbBeat;
    const tb = sbBeat.twistBeat;
    const reliefDur = Number(Math.min(1.0, Math.max(0.8, tb?.reliefDurationSec ?? 0.85)).toFixed(3));
    const minPayoffDur = 0.45;
    const payoffDur = Number(Math.max(minPayoffDur, manifestDurationSec - reliefDur).toFixed(3));
    const totalSubDur = Number((reliefDur + payoffDur).toFixed(3));
    const twistExtraSec = Math.max(0, Number((totalSubDur - manifestDurationSec).toFixed(3)));

    const reliefCamera =
      tb?.reliefCamera ??
      (tb?.reliefCameraRole
        ? resolveCameraRoleToPreset(currentScene, tb.reliefCameraRole)
        : currentCamera);
    const reliefLighting = tb?.reliefLighting ?? currentLighting;
    const reliefActors: Record<string, ActorPatch> | undefined =
      tb?.reliefTargetEyes || tb?.reliefActorPose
        ? {
            hero: {
              ...(tb.reliefActorPose ? { pose: tb.reliefActorPose } : {}),
              face: {
                eyes: tb.reliefTargetEyes ?? 'awkward_smile',
                brows: 'neutral',
              },
            },
          }
        : {
            hero: {
              face: {
                eyes: 'awkward_smile',
                brows: 'neutral',
              },
            },
          };

    const payoffCamera =
      tb?.payoffCamera ??
      (tb?.payoffCameraRole
        ? resolveCameraRoleToPreset(currentScene, tb.payoffCameraRole)
        : baseShot.camera ??
          (baseShot.cameraRole
            ? resolveCameraRoleToPreset(currentScene, baseShot.cameraRole)
            : resolveCameraRoleToPreset(currentScene, 'twist_reveal')));

    const reliefShot: ShotPatch = {
      idSuffix: '_relief',
      durationSec: reliefDur,
      tags: Array.from(
        new Set(['false_relief', ...combinedTags.filter((t) => t !== 'visual_payoff')]),
      ) as BeatTag[],
      camera: reliefCamera,
      lighting: reliefLighting,
      subtitle: manifestText ? '' : baseShot.subtitle ?? '',
      actors: reliefActors,
      sfx: [],
    };

    const payoffShot: ShotPatch = {
      ...baseShot,
      idSuffix: '_payoff',
      durationSec: payoffDur,
      tags: Array.from(new Set([...combinedTags, 'visual_payoff'])) as BeatTag[],
      transition: tb?.payoffTransition ?? baseShot.transition ?? 'whip_pan',
      camera: payoffCamera,
      lighting: tb?.payoffLighting ?? baseShot.lighting,
      actors: tb?.payoffActors ?? baseShot.actors,
      stageState: tb?.payoffStageState ?? baseShot.stageState,
      uiOverlay: tb?.payoffUiOverlay ?? baseShot.uiOverlay,
      subtitle:
        baseShot.subtitle !== undefined
          ? baseShot.subtitle
          : manifestSubtitle ?? manifestText,
      sfx: withJCutSfx(
        baseShot.sfx,
        tb?.triggerSfx ?? 'error_beep',
        tb?.triggerSfxVolume ?? 0.72,
      ),
    };

    return {
      subSpecs: [reliefShot, payoffShot],
      durations: [reliefDur, payoffDur],
      twistExtraSec,
    };
  }

  const subSpecs: ShotPatch[] =
    sbBeat.shots && sbBeat.shots.length > 0 ? sbBeat.shots : [sbBeat];
  const durations = resolveShotDurations(manifestDurationSec, subSpecs);
  return { subSpecs, durations, twistExtraSec: 0 };
}

export function compileStoryboard(episodeId: string): string {
  const epDir = episodeDir(episodeId);
  const sbPath = path.join(epDir, 'storyboard.json');
  const manifestPath = path.join(episodeAudioDir(episodeId), 'audio_manifest.json');

  if (!fs.existsSync(sbPath)) {
    throw new Error(`Missing ${sbPath}`);
  }
  if (!fs.existsSync(manifestPath)) {
    throw new Error(`Missing ${manifestPath}. Run "npm run tts -- ${episodeId}" first.`);
  }

  const storyboard = StoryboardSchema.parse(JSON.parse(fs.readFileSync(sbPath, 'utf-8')));
  const manifest = AudioManifestSchema.parse(JSON.parse(fs.readFileSync(manifestPath, 'utf-8')));
  const fps = storyboard.fps ?? manifest.fps ?? 30;
  const resolvedAbtGate = storyboard.abtGate ?? manifest.abtGate;

  // ABT + Hook Gatekeeper check before compiling storyboard -> timeline
  const endingTexts = [
    ...manifest.beats.slice(-2).map((b) => b.text),
    ...Object.values(storyboard.beats)
      .slice(-2)
      .map((b) => b.commentPrompt ?? ''),
  ];
  const abtEval = evaluateAbtGate({
    episodeId: storyboard.episodeId,
    clipType: storyboard.clipType ?? 'episode',
    abtGate: resolvedAbtGate,
    endingTexts,
  });
  for (const w of abtEval.warnings) {
    console.warn(`[Compiler WARN] ${w}`);
  }
  if (abtEval.errors.length > 0) {
    throw new Error(abtEval.errors.join('\n'));
  }

  let currentScene: SceneId = storyboard.scene;
  let currentLighting: LightingPresetId = 'minimarket_normal';
  let currentCamera: CameraPresetId = 'wide_establish';
  let currentBgmTrack: BgmId | undefined = undefined;
  let currentStageState: StageState | undefined = storyboard.initialStageState
    ? { ...storyboard.initialStageState }
    : undefined;

  let currentActors: Record<string, ActorBeatState> = {};
  for (const actor of storyboard.actors) {
    currentActors[actor.id] = mergeActorState(
      DEFAULT_ACTOR_STATE,
      storyboard.initialActors?.[actor.id],
      false,
      currentScene,
      actor.slot,
      currentLighting,
    );
  }

  const compiledBeats: TimelineBeat[] = [];
  let extraShiftSec = 0;
  let autoCoercedMouthCount = 0;

  for (let mIdx = 0; mIdx < manifest.beats.length; mIdx++) {
    const mBeat = manifest.beats[mIdx];
    const isLastManifestBeat = mIdx === manifest.beats.length - 1;
    const sbBeat = storyboard.beats[mBeat.id];
    if (!sbBeat) {
      throw new Error(`Beat "${mBeat.id}" exists in audio_manifest.json but is missing in storyboard.json`);
    }

    const { subSpecs, durations, twistExtraSec } = buildSubShotsForBeat(
      sbBeat,
      mBeat.tags,
      mBeat.durationSec,
      mBeat.text,
      mBeat.subtitle,
      currentScene,
      currentCamera,
      currentLighting,
    );
    const beatStartBase = mBeat.startSec + extraShiftSec;
    let relCursorSec = 0;
    let beatTrimDelta = 0;

    const beatIsTwist =
      (mBeat.tags ?? []).some((t) => t === 'plot_twist' || t === 'irony') ||
      (sbBeat.tags ?? []).some((t) => t === 'plot_twist' || t === 'irony');

    for (let i = 0; i < subSpecs.length; i++) {
      const shot = subSpecs[i];
      const baseTags =
        beatIsTwist && i >= 2
          ? (mBeat.tags ?? []).filter((t) => t !== 'plot_twist' && t !== 'irony')
          : mBeat.tags ?? [];
      const sbTags =
        beatIsTwist && i >= 2
          ? (sbBeat.tags ?? []).filter((t) => t !== 'plot_twist' && t !== 'irony')
          : sbBeat.tags ?? [];
      const shotTags = Array.from(
        new Set([...baseTags, ...sbTags, ...(shot.tags ?? [])]),
      ) as BeatTag[];
      const isFirstSub = i === 0;
      const isLastSub = i === subSpecs.length - 1;

      const isClosingCta =
        shotTags.includes('closing_cta') ||
        (isLastManifestBeat &&
          (Boolean(shot.commentPrompt?.trim()) ||
            shot.actors?.hero?.acting === 'fourth_wall_stare'));

      const origShotDur = durations[i];
      const shotDur =
        mBeat.speaker === null
          ? trimShotSilence(origShotDur, shotTags, isClosingCta, `${mBeat.id}_sub${i}`)
          : origShotDur;
      if (shotDur !== origShotDur) {
        beatTrimDelta += shotDur - origShotDur;
      }

      const rawPostPause = isLastSub ? (sbBeat.holdTail ? 0 : mBeat.postPauseSec) : 0;
      const postPause =
        rawPostPause > 0
          ? trimShotSilence(rawPostPause, shotTags, isClosingCta, `${mBeat.id}_postPause`)
          : 0;
      if (isLastSub && !sbBeat.holdTail && postPause !== rawPostPause) {
        beatTrimDelta += postPause - rawPostPause;
      }

      const nextScene = shot.scene ?? currentScene;
      const sceneChanged = nextScene !== currentScene;
      currentScene = nextScene;

      currentLighting = shot.lighting ?? currentLighting;
      currentBgmTrack = shot.bgmTrack ?? currentBgmTrack;
      currentCamera = shot.camera
        ? shot.camera
        : shot.cameraRole
          ? resolveCameraRoleToPreset(currentScene, shot.cameraRole)
          : currentCamera;
      currentStageState = mergeStageState(currentStageState, shot.stageState, sceneChanged);

      const deliveryType = shot.deliveryType ?? mBeat.deliveryType;
      const isMumbleSelfTalk =
        shot.actors?.hero?.acting === 'mumble_self_talk' && shot.lipSync === true;
      const isInnerBeat =
        !isMumbleSelfTalk &&
        (deliveryType === 'raka_inner' || mBeat.lipSync === false || shot.lipSync === false);
      const lipSync = shot.lipSync ?? (isInnerBeat ? false : mBeat.lipSync);
      const audioEffect =
        shot.audioEffect ?? (deliveryType === 'raka_inner' ? 'inner_monologue' : mBeat.audioEffect);

      const nextActors: Record<string, ActorBeatState> = {};
      for (const actor of storyboard.actors) {
        const id = actor.id;
        const prevActor = currentActors[id] ?? DEFAULT_ACTOR_STATE;
        const explicitPatch = shot.actors?.[id];

        let forcedVisible: boolean | undefined;
        if (shot.onlyActors) {
          forcedVisible = shot.onlyActors.includes(id);
        } else if (shot.hideActors?.includes(id)) {
          forcedVisible = false;
        }

        const mergedPatch: ActorPatch | undefined =
          forcedVisible !== undefined && explicitPatch?.visible === undefined
            ? { ...(explicitPatch ?? {}), visible: forcedVisible }
            : explicitPatch;

        const nextActor = mergeActorState(
          prevActor,
          mergedPatch,
          sceneChanged,
          currentScene,
          actor.slot,
          currentLighting,
        );

        // Automated speaker lip-sync & inner-monologue / narrator mouth-lock safety
        if (mBeat.speaker === id && lipSync && mBeat.speaker !== 'narator') {
          if (explicitPatch?.face?.mouth === undefined) {
            nextActor.face.mouth = 'auto_lipsync';
          }
        } else if (nextActor.face.mouth === 'auto_lipsync') {
          if (
            explicitPatch?.face?.mouth === 'auto_lipsync' &&
            (mBeat.speaker === 'narator' || mBeat.speaker === null || !lipSync)
          ) {
            autoCoercedMouthCount++;
          }
          nextActor.face.mouth =
            isInnerBeat && (nextActor.face.eyes === 'panic_wide' || nextActor.face.brows === 'worried')
              ? 'wavy_panic'
              : isInnerBeat || nextActor.acting === 'fourth_wall_stare'
                ? 'flat_line'
                : 'closed_neutral';
        }

        nextActors[id] = nextActor;
      }
      currentActors = nextActors;

      const envStart = Math.min(mBeat.lipSyncEnvelope.length, Math.round(relCursorSec * fps));
      const envEnd = Math.min(
        mBeat.lipSyncEnvelope.length,
        Math.round((relCursorSec + shotDur) * fps),
      );
      const shotEnvelope = mBeat.lipSyncEnvelope.slice(envStart, envEnd);

      const shotId =
        subSpecs.length === 1
          ? mBeat.id
          : shot.idSuffix
            ? `${mBeat.id}${shot.idSuffix}`
            : `${mBeat.id}${String.fromCharCode(97 + i)}`;

      compiledBeats.push({
        id: shotId,
        scene: currentScene === storyboard.scene ? undefined : currentScene,
        startSec: Number((beatStartBase + relCursorSec).toFixed(3)),
        durationSec: shotDur,
        postPauseSec: postPause,
        speaker: mBeat.speaker,
        deliveryType,
        ...(shotTags.length > 0 ? { tags: shotTags } : {}),
        ...(shot.transition ? { transition: shot.transition } : {}),
        lipSync,
        audioEffect,
        audioFile: isFirstSub ? mBeat.audioFile : null,
        ...(isFirstSub && subSpecs.length > 1 && mBeat.audioFile
          ? { audioDurationSec: mBeat.durationSec }
          : {}),
        lipSyncEnvelope: lipSync ? shotEnvelope : shotEnvelope.map(() => 0),
        subtitle: shot.subtitle !== undefined ? shot.subtitle : (mBeat.subtitle ?? ''),
        lighting: currentLighting,
        camera: currentCamera,
        ...(shot.cameraOverride ? { cameraOverride: shot.cameraOverride } : {}),
        ...(currentBgmTrack !== undefined ? { bgmTrack: currentBgmTrack } : {}),
        stageState: currentStageState,
        actorStates: currentActors,
        uiOverlay: shot.uiOverlay ?? { type: 'none' },
        hookBanner: shot.hookBanner,
        commentPrompt: shot.commentPrompt,
        sfx: shot.sfx ?? [],
      });

      relCursorSec += shotDur;
    }

    extraShiftSec += twistExtraSec + beatTrimDelta;

    // Optional post-beat hold shot (e.g. final punchline freeze)
    if (sbBeat.holdTail) {
      const ht = sbBeat.holdTail;
      const htTags = Array.from(new Set([...(ht.tags ?? [])])) as BeatTag[];
      const htClosingCta =
        htTags.includes('closing_cta') ||
        (isLastManifestBeat &&
          (Boolean(ht.commentPrompt?.trim()) ||
            ht.actors?.hero?.acting === 'fourth_wall_stare'));
      const rawHtDur = ht.durationSec ?? 1.15;
      const htDur = trimShotSilence(rawHtDur, htTags, htClosingCta, `${mBeat.id}_hold`);
      const htScene = ht.scene ?? currentScene;
      const sceneChanged = htScene !== currentScene;
      currentScene = htScene;
      currentLighting = ht.lighting ?? currentLighting;
      currentBgmTrack = ht.bgmTrack ?? currentBgmTrack;
      currentCamera = ht.camera
        ? ht.camera
        : ht.cameraRole
          ? resolveCameraRoleToPreset(currentScene, ht.cameraRole)
          : currentCamera;
      currentStageState = mergeStageState(currentStageState, ht.stageState, sceneChanged);

      const nextActors: Record<string, ActorBeatState> = {};
      for (const actor of storyboard.actors) {
        const id = actor.id;
        const prevActor = currentActors[id] ?? DEFAULT_ACTOR_STATE;
        const explicitPatch = ht.actors?.[id];
        let forcedVisible: boolean | undefined;
        if (ht.onlyActors) forcedVisible = ht.onlyActors.includes(id);
        else if (ht.hideActors?.includes(id)) forcedVisible = false;

        const mergedPatch: ActorPatch | undefined =
          forcedVisible !== undefined && explicitPatch?.visible === undefined
            ? { ...(explicitPatch ?? {}), visible: forcedVisible }
            : explicitPatch;

        const nextActor = mergeActorState(
          prevActor,
          mergedPatch,
          sceneChanged,
          currentScene,
          actor.slot,
          currentLighting,
        );
        if (nextActor.face.mouth === 'auto_lipsync') {
          nextActor.face.mouth =
            nextActor.acting === 'fourth_wall_stare' ? 'flat_line' : 'closed_neutral';
        }
        nextActors[id] = nextActor;
      }
      currentActors = nextActors;

      const htDeliveryType =
        ht.deliveryType ??
        (ht.actors?.hero?.acting === 'fourth_wall_stare' ? 'raka_fourth_wall' : 'silent_action');

      compiledBeats.push({
        id: ht.id ?? `${mBeat.id}_hold`,
        scene: currentScene === storyboard.scene ? undefined : currentScene,
        startSec: Number((beatStartBase + relCursorSec).toFixed(3)),
        durationSec: Number(htDur.toFixed(3)),
        postPauseSec: 0,
        speaker: null,
        deliveryType: htDeliveryType,
        ...(htTags.length > 0 ? { tags: htTags } : {}),
        ...(ht.transition ? { transition: ht.transition } : {}),
        lipSync: false,
        audioEffect: 'none',
        audioFile: null,
        subtitle: ht.subtitle ?? '',
        lighting: currentLighting,
        camera: currentCamera,
        ...(ht.cameraOverride ? { cameraOverride: ht.cameraOverride } : {}),
        ...(currentBgmTrack !== undefined ? { bgmTrack: currentBgmTrack } : {}),
        stageState: currentStageState,
        actorStates: currentActors,
        uiOverlay: ht.uiOverlay ?? { type: 'none' },
        hookBanner: ht.hookBanner,
        commentPrompt: ht.commentPrompt,
        sfx: ht.sfx ?? [],
      });

      // Shift any subsequent beats if holdTail replaced a shorter postPauseSec
      extraShiftSec += htDur - mBeat.postPauseSec;
    }
  }

  const timeline = TimelineSchema.parse({
    episodeId: storyboard.episodeId,
    title: storyboard.title,
    deliveryMode: storyboard.deliveryMode ?? manifest.deliveryMode ?? 'inner_monologue_4th_wall',
    clipType: storyboard.clipType ?? 'episode',
    cameraStyle: storyboard.cameraStyle ?? 'classic',
    ...(resolvedAbtGate ? { abtGate: resolvedAbtGate } : {}),
    fps,
    width: storyboard.width,
    height: storyboard.height,
    scene: storyboard.scene,
    bgm: storyboard.bgm,
    actors: storyboard.actors,
    beats: compiledBeats,
  });

  const outPath = path.join(epDir, 'timeline.json');
  fs.writeFileSync(outPath, JSON.stringify(timeline, null, 2));

  if (autoCoercedMouthCount > 0) {
    console.log(`[Compiler] Auto-coerced ${autoCoercedMouthCount} narrator/silence auto_lipsync mouth state(s) to closed_neutral.`);
  }
  console.log(`[Compiler] Compiled ${sbPath} -> ${outPath} (${timeline.beats.length} shots).`);
  return outPath;
}

if (process.argv[1]?.includes('compile-storyboard')) {
  const episodeId = process.argv.slice(2).find((a) => !a.startsWith('--'));
  if (!episodeId) {
    console.error('Usage: npm run ep:compile -- <episodeId>');
    process.exit(1);
  }
  compileStoryboard(episodeId);
}
