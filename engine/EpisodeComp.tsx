import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { THEME } from './theme';
import type { ActorBeatState, Timeline, TimelineBeat } from './schema/timeline.schema';
import { KasirMinimarketSet } from './three/sets/KasirMinimarket';
import { LuarMinimarketSet } from './three/sets/LuarMinimarket';
import { BarbershopSet } from './three/sets/Barbershop';
import { WartegSet } from './three/sets/Warteg';
import { KafeSet } from './three/sets/Kafe';
import { KosanSet } from './three/sets/Kosan';
import { StudioEnv } from './three/StudioEnv';
import { StudioPostProcessing } from './three/StudioPostProcessing';
import { STAGE_MANIFESTS } from './three/sets/stageManifest';
import { resolveSlotTransform } from './three/sets/registry';
import { CharacterRig } from './three/CharacterRig';
import { CameraRig, computeCameraTransform } from './three/CameraRig';
import { CharacterRimLights, LightingRig, type RimLightActorSpec } from './three/LightingRig';
import { GlassOverlay } from './ui/GlassOverlay';
import { MicroSubtitle } from './ui/MicroSubtitle';
import { FilmOverlay, SceneBackdrop } from './ui/FilmOverlay';
import './fonts';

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

export interface EpisodeCompProps {
  timeline: Timeline;
}

function findActiveBeat(
  beats: TimelineBeat[],
  timeSec: number,
): { beat: TimelineBeat; index: number } {
  for (let i = beats.length - 1; i >= 0; i--) {
    if (timeSec >= beats[i].startSec) {
      return { beat: beats[i], index: i };
    }
  }
  return { beat: beats[0], index: 0 };
}

export const EpisodeComp: React.FC<EpisodeCompProps> = ({ timeline }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const timeSec = frame / fps;

  const { beat, index } = findActiveBeat(timeline.beats, timeSec);
  const prevBeat = index > 0 ? timeline.beats[index - 1] : undefined;

  const beatStartFrame = Math.round(beat.startSec * fps);
  const speechDurationFrames = Math.max(1, Math.round(beat.durationSec * fps));
  const totalBeatFrames = Math.max(
    1,
    Math.round((beat.durationSec + beat.postPauseSec) * fps),
  );
  const framesIntoBeat = Math.max(0, frame - beatStartFrame);
  const isSpeakingWindow =
    beat.speaker !== null && framesIntoBeat < speechDurationFrames;
  const isMumbleSelfTalkBeat =
    beat.lipSync === true &&
    Object.values(beat.actorStates).some(
      (a) => a.visible !== false && a.acting === 'mumble_self_talk',
    );
  const isInnerMonologueBeat =
    !isMumbleSelfTalkBeat &&
    (beat.deliveryType === 'raka_inner' || beat.lipSync === false);
  const isFourthWallStareBeat = Object.values(beat.actorStates).some(
    (a) => a.visible !== false && a.acting === 'fourth_wall_stare',
  );

  const getMouthOpenness = (actorId: string): number => {
    if (!isSpeakingWindow || beat.speaker !== actorId || isInnerMonologueBeat) return 0;
    const actorState = beat.actorStates[actorId];
    const ampScale =
      actorState?.mouthAmplitudeScale ??
      (actorState?.acting === 'mumble_self_talk' ? 0.52 : 1.0);
    if (beat.lipSyncEnvelope && beat.lipSyncEnvelope.length > 0) {
      const idx = Math.min(beat.lipSyncEnvelope.length - 1, framesIntoBeat);
      return Number(((beat.lipSyncEnvelope[idx] ?? 0) * ampScale).toFixed(3));
    }
    // Deterministic fallback syllable cadence for audio-less preview beats
    const syll = Math.abs(Math.sin(framesIntoBeat * 0.52) * Math.cos(framesIntoBeat * 0.21));
    return syll > 0.18 ? Number((Math.min(1, syll * 1.15) * ampScale).toFixed(3)) : 0;
  };

  // Duck BGM softly whenever a character is speaking, and duck deeper during intimate inner monologue
  const bgmBaseVol = timeline.bgm.volume ?? 0.16;

  // Build contiguous BGM runs (supports optional per-beat bgmTrack overrides & abrupt dead-silence cuts)
  const bgmRuns: Array<{
    track: Timeline['bgm']['track'];
    startFrame: number;
    endFrame: number;
    nextTrack: Timeline['bgm']['track'] | null;
  }> = [];
  for (let i = 0; i < timeline.beats.length; i++) {
    const b = timeline.beats[i];
    const resolvedTrack = b.bgmTrack ?? timeline.bgm.track;
    const sFrame = Math.round(b.startSec * fps);
    const eFrame = Math.max(
      sFrame + 1,
      Math.round((b.startSec + b.durationSec + b.postPauseSec) * fps),
    );
    const prevRun = bgmRuns[bgmRuns.length - 1];
    if (prevRun && prevRun.track === resolvedTrack) {
      prevRun.endFrame = Math.max(prevRun.endFrame, eFrame);
    } else {
      if (prevRun) prevRun.nextTrack = resolvedTrack;
      bgmRuns.push({
        track: resolvedTrack,
        startFrame: sFrame,
        endFrame: eFrame,
        nextTrack: null,
      });
    }
  }

  const getBgmVolumeAtGlobalFrame = (
    globalFrame: number,
    runStartFrame: number,
    runEndFrame: number,
    nextTrack: Timeline['bgm']['track'] | null,
  ): number => {
    const { beat: bAt } = findActiveBeat(timeline.beats, globalFrame / fps);
    const bStartF = Math.round(bAt.startSec * fps);
    const bSpeechF = Math.max(1, Math.round(bAt.durationSec * fps));
    const speaking = bAt.speaker !== null && globalFrame - bStartF < bSpeechF;
    const inner = bAt.deliveryType === 'raka_inner' || bAt.lipSync === false;
    let vol = speaking ? (inner ? bgmBaseVol * 0.28 : bgmBaseVol * 0.55) : bgmBaseVol;

    // Gentle fade-in when a new track enters mid-video
    const fadeInFrames = Math.round(fps * 0.35);
    if (runStartFrame > 0 && globalFrame - runStartFrame < fadeInFrames) {
      vol *= Math.max(0, (globalFrame - runStartFrame) / Math.max(1, fadeInFrames));
    }
    // Gentle fade-out when cross-switching to another BGM track (abrupt cut when switching to 'none'!)
    if (nextTrack && nextTrack !== 'none') {
      const fadeOutFrames = Math.round(fps * 0.25);
      const rem = runEndFrame - globalFrame;
      if (rem < fadeOutFrames) {
        vol *= Math.max(0, rem / Math.max(1, fadeOutFrames));
      }
    }
    return vol;
  };

  const activeScene = beat.scene ?? timeline.scene;

  // Compute contiguous camera span so split sub-beats with the same camera don't reset dolly/zoom
  const beatCamOverrideKey = JSON.stringify(beat.cameraOverride ?? null);
  let camStartIdx = index;
  while (
    camStartIdx > 0 &&
    timeline.beats[camStartIdx - 1].camera === beat.camera &&
    (timeline.beats[camStartIdx - 1].scene ?? timeline.scene) === activeScene &&
    JSON.stringify(timeline.beats[camStartIdx - 1].cameraOverride ?? null) === beatCamOverrideKey
  ) {
    camStartIdx--;
  }
  let camEndIdx = index;
  while (
    camEndIdx < timeline.beats.length - 1 &&
    timeline.beats[camEndIdx + 1].camera === beat.camera &&
    (timeline.beats[camEndIdx + 1].scene ?? timeline.scene) === activeScene &&
    JSON.stringify(timeline.beats[camEndIdx + 1].cameraOverride ?? null) === beatCamOverrideKey
  ) {
    camEndIdx++;
  }
  const camStartFrame = Math.round(timeline.beats[camStartIdx].startSec * fps);
  const camEndBeat = timeline.beats[camEndIdx];
  const camEndFrame = Math.round(
    (camEndBeat.startSec + camEndBeat.durationSec + camEndBeat.postPauseSec) * fps,
  );
  const contiguousFramesIntoBeat = Math.max(0, frame - camStartFrame);
  const contiguousTotalFrames = Math.max(1, camEndFrame - camStartFrame);

  // Compute contiguous uiOverlay span so identical cards across sub-beats don't flicker/re-spring
  const overlayKey = JSON.stringify(beat.uiOverlay);
  let ovStartIdx = index;
  while (
    ovStartIdx > 0 &&
    beat.uiOverlay.type !== 'none' &&
    JSON.stringify(timeline.beats[ovStartIdx - 1].uiOverlay) === overlayKey
  ) {
    ovStartIdx--;
  }
  let ovEndIdx = index;
  while (
    ovEndIdx < timeline.beats.length - 1 &&
    beat.uiOverlay.type !== 'none' &&
    JSON.stringify(timeline.beats[ovEndIdx + 1].uiOverlay) === overlayKey
  ) {
    ovEndIdx++;
  }
  const ovStartFrame = Math.round(timeline.beats[ovStartIdx].startSec * fps);
  const ovEndBeat = timeline.beats[ovEndIdx];
  const ovEndFrame = Math.round(
    (ovEndBeat.startSec + ovEndBeat.durationSec + ovEndBeat.postPauseSec) * fps,
  );
  const overlayFramesInto = Math.max(0, frame - ovStartFrame);
  const overlayTotalFrames = Math.max(1, ovEndFrame - ovStartFrame);

  const effectiveOverlay = beat.commentPrompt ? { type: 'none' as const } : beat.uiOverlay;

  const cameraTransform = computeCameraTransform({
    scene: activeScene,
    preset: beat.camera,
    cameraStyle: timeline.cameraStyle,
    cameraOverride: beat.cameraOverride,
    prevPreset: prevBeat?.camera,
    prevCameraOverride: prevBeat?.cameraOverride,
    transition: beat.transition,
    framesIntoBeat,
    beatDurationFrames: totalBeatFrames,
    contiguousFramesIntoBeat,
    contiguousTotalFrames,
    frame,
    fps,
    fourthWallPushIn: isFourthWallStareBeat,
  });

  const resolvedActors = timeline.actors
    .map((actor, actorIdx) => {
      const actorState = beat.actorStates[actor.id] ?? DEFAULT_ACTOR_STATE;
      if (actorState.visible === false) return null;

      const prevActorState = prevBeat?.actorStates[actor.id];
      const targetSlotId = actorState.slotOverride ?? actor.slot;
      const targetSlot = resolveSlotTransform(activeScene, targetSlotId);

      let pos: [number, number, number] = targetSlot.position;
      let rotY = targetSlot.rotationY;

      if (actorState.walkFromSlot) {
        const startSlot = resolveSlotTransform(activeScene, actorState.walkFromSlot);
        const walkT = interpolate(
          framesIntoBeat,
          [0, Math.max(1, totalBeatFrames)],
          [0, 1],
          {
            easing: THEME.easings.inOutCubic,
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          },
        );
        pos = [
          startSlot.position[0] + (targetSlot.position[0] - startSlot.position[0]) * walkT,
          startSlot.position[1] + (targetSlot.position[1] - startSlot.position[1]) * walkT,
          startSlot.position[2] + (targetSlot.position[2] - startSlot.position[2]) * walkT,
        ];
        const dx = targetSlot.position[0] - startSlot.position[0];
        const dz = targetSlot.position[2] - startSlot.position[2];
        if (Math.hypot(dx, dz) > 0.05) {
          const travelAngle = Math.atan2(dx, dz);
          rotY =
            walkT > 0.85
              ? travelAngle + ((targetSlot.rotationY - travelAngle) * (walkT - 0.85)) / 0.15
              : travelAngle;
        }
      }

      return {
        actor,
        actorIdx,
        actorState,
        prevActorState,
        pos,
        rotY,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const rimLightActors: RimLightActorSpec[] = resolvedActors.map(({ actor, pos }) => ({
    id: actor.id,
    position: pos,
    isPrimary: actor.id === 'hero' || actor.id === beat.speaker,
  }));

  return (
    <AbsoluteFill>
      {/* LAYER 1: Dynamic Mood Gradient Backdrop */}
      <SceneBackdrop lighting={beat.lighting} />

      {/* LAYER 2: Pure Procedural 3D Diorama World */}
      <ThreeCanvas
        width={width}
        height={height}
        shadows={
          activeScene === 'stage_warteg' ||
          activeScene === 'stage_kafe' ||
          activeScene === 'stage_kosan' ||
          activeScene === 'barbershop'
            ? 'soft'
            : 'percentage'
        }
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <LightingRig
          preset={beat.lighting}
          prevPreset={prevBeat?.lighting}
          framesIntoBeat={framesIntoBeat}
          frame={frame}
          fps={fps}
          scene={activeScene}
          nightMode={Boolean(beat.stageState?.nightMode)}
          electricFlicker={Boolean(beat.stageState?.electricFlicker)}
        />

        <StudioEnv
          scene={activeScene}
          lighting={beat.lighting}
          nightMode={Boolean(beat.stageState?.nightMode)}
        />

        <CharacterRimLights
          actors={rimLightActors}
          cameraPosition={cameraTransform.position}
          scene={activeScene}
          preset={beat.lighting}
        />

        <CameraRig
          scene={activeScene}
          preset={beat.camera}
          cameraStyle={timeline.cameraStyle}
          cameraOverride={beat.cameraOverride}
          prevPreset={prevBeat?.camera}
          prevCameraOverride={prevBeat?.cameraOverride}
          transition={beat.transition}
          framesIntoBeat={framesIntoBeat}
          beatDurationFrames={totalBeatFrames}
          contiguousFramesIntoBeat={contiguousFramesIntoBeat}
          contiguousTotalFrames={contiguousTotalFrames}
          frame={frame}
          fps={fps}
          fourthWallPushIn={isFourthWallStareBeat}
          isPanicPeak={beat.lighting === 'panic_peak'}
        />

        {activeScene === 'kasir_minimarket' && (
          <KasirMinimarketSet
            stageState={beat.stageState}
            counterState={beat.counterState}
            framesIntoBeat={framesIntoBeat}
            frame={frame}
            fps={fps}
          />
        )}
        {activeScene === 'luar_minimarket' && (
          <LuarMinimarketSet
            stageState={beat.stageState}
            framesIntoBeat={framesIntoBeat}
            fps={fps}
            isWalkingOut={Boolean(beat.actorStates.hero?.walkFromSlot)}
          />
        )}
        {activeScene === 'barbershop' && (
          <BarbershopSet
            stageState={beat.stageState}
            framesIntoBeat={framesIntoBeat}
            frame={frame}
            fps={fps}
          />
        )}
        {activeScene === 'stage_warteg' && (
          <WartegSet
            stageState={beat.stageState}
            lighting={beat.lighting}
            framesIntoBeat={framesIntoBeat}
            frame={frame}
            fps={fps}
          />
        )}
        {activeScene === 'stage_kafe' && (
          <KafeSet
            stageState={beat.stageState}
            framesIntoBeat={framesIntoBeat}
            frame={frame}
            fps={fps}
          />
        )}
        {activeScene === 'stage_kosan' && (
          <KosanSet
            stageState={beat.stageState}
            lighting={beat.lighting}
            framesIntoBeat={framesIntoBeat}
            frame={frame}
            fps={fps}
          />
        )}

        {resolvedActors.map(({ actor, actorIdx, actorState, prevActorState, pos, rotY }) => (
          <CharacterRig
            key={actor.id}
            actorId={actor.id}
            speaker={beat.speaker}
            variant={actor.variant}
            accessories={actor.accessories}
            position={pos}
            rotationY={rotY}
            state={actorState}
            prevState={prevActorState}
            framesIntoBeat={framesIntoBeat}
            beatDurationFrames={totalBeatFrames}
            frame={frame}
            fps={fps}
            mouthOpenness={getMouthOpenness(actor.id)}
            lipSync={beat.lipSync}
            cameraPosition={cameraTransform.position}
            actorSeed={actorIdx + 1}
          />
        ))}

        <StudioPostProcessing
          scene={activeScene}
          vignetteDarkness={
            STAGE_MANIFESTS[activeScene].mood_presets[beat.lighting]?.vignette ?? 0.35
          }
          dof={
            cameraTransform.dof?.enabled
              ? {
                  enabled: true,
                  target: cameraTransform.focusTarget,
                  bokehScale: cameraTransform.dof.bokehScale,
                  focusRange: cameraTransform.dof.focusRange,
                }
              : undefined
          }
        />
      </ThreeCanvas>

      {/* LAYER 3: Clean Glassmorphism HUD & Smart Micro-Subtitle (Single Focal Point) */}
      {beat.hookBanner && (
        <div
          style={{
            position: 'absolute',
            top: THEME.safeZone.top,
            left: THEME.safeZone.left,
            right: THEME.safeZone.right,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              background: '#FFE14D',
              border: '3px solid #141923',
              borderRadius: 18,
              padding: '12px 26px',
              boxShadow: '0 14px 36px rgba(0,0,0,0.42)',
            }}
          >
            <span
              style={{
                fontFamily: THEME.fonts.display,
                fontSize: 46,
                fontWeight: 900,
                letterSpacing: '-0.03em',
                color: '#141923',
                textAlign: 'center',
                display: 'block',
                lineHeight: 1.05,
              }}
            >
              {beat.hookBanner}
            </span>
          </div>
        </div>
      )}

      {beat.commentPrompt && (
        <div
          style={{
            position: 'absolute',
            top: THEME.safeZone.top,
            left: THEME.safeZone.left,
            right: THEME.safeZone.right + 20,
            display: 'flex',
            justifyContent: 'center',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              background: 'rgba(255, 253, 247, 0.96)',
              border: '2.5px solid #0F172A',
              borderRadius: 18,
              padding: '14px 24px',
              boxShadow: '0 12px 32px rgba(0,0,0,0.35)',
            }}
          >
            <span
              style={{
                fontFamily: THEME.fonts.display,
                fontSize: 34,
                fontWeight: 800,
                color: '#0F172A',
                textAlign: 'center',
                display: 'block',
                lineHeight: 1.18,
              }}
            >
              {beat.commentPrompt}
            </span>
          </div>
        </div>
      )}

      <GlassOverlay
        overlay={effectiveOverlay}
        framesIntoBeat={overlayFramesInto}
        beatDurationFrames={overlayTotalFrames}
        fps={fps}
      />

      <MicroSubtitle
        text={beat.subtitle}
        activeOverlay={effectiveOverlay}
        framesIntoBeat={framesIntoBeat}
        speechDurationFrames={speechDurationFrames}
        fps={fps}
      />

      {/* LAYERS 4 & 5: Cinematic Color Grade + Film Grain + Soft Vignette */}
      <FilmOverlay
        lighting={beat.lighting}
        prevLighting={prevBeat?.lighting}
        framesIntoBeat={framesIntoBeat}
        frame={frame}
        fps={fps}
      />

      {/* AUDIO LAYER: Ducked BGM (Global or Per-Beat Dynamic Runs) + Per-Beat Voiceover + Timed SFX */}
      {bgmRuns.map((run, rIdx) => {
        if (run.track === 'none') return null;
        const dur = Math.max(1, run.endFrame - run.startFrame);
        return (
          <Sequence key={`bgm_run_${rIdx}_${run.track}`} from={run.startFrame} durationInFrames={dur}>
            <Audio
              src={staticFile(`assets/audio/${run.track}.wav`)}
              loop
              volume={(localFrame) =>
                getBgmVolumeAtGlobalFrame(
                  run.startFrame + localFrame,
                  run.startFrame,
                  run.endFrame,
                  run.nextTrack,
                )
              }
            />
          </Sequence>
        );
      })}

      {timeline.beats.map((b) => {
        const bStart = Math.round(b.startSec * fps);
        const bSpeechDur = Math.max(
          1,
          Math.ceil(((b.audioDurationSec ?? b.durationSec) + 0.15) * fps),
        );
        return (
          <React.Fragment key={b.id}>
            {b.audioFile && (
              <Sequence from={bStart} durationInFrames={bSpeechDur}>
                <Audio src={staticFile(b.audioFile)} volume={1.0} />
              </Sequence>
            )}
            {b.sfx.map((sfx, sIdx) => {
              const sfxFrame = Math.max(
                0,
                Math.round((b.startSec + sfx.atOffsetSec) * fps),
              );
              return (
                <Sequence key={`${b.id}_sfx_${sIdx}`} from={sfxFrame}>
                  <Audio
                    src={staticFile(`assets/audio/${sfx.id}.wav`)}
                    volume={sfx.volume}
                  />
                </Sequence>
              );
            })}
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
