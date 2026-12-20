import { z } from 'zod';
import {
  AbtGateSchema,
  ActingIdSchema,
  ActorCastSchema,
  ActorSlotIdSchema,
  AudioEffectIdSchema,
  BasePostureIdSchema,
  BeatDeliveryTypeSchema,
  BeatTagSchema,
  BgmIdSchema,
  BrowExpressionIdSchema,
  CameraOverrideSchema,
  CameraPresetIdSchema,
  CameraRoleIdSchema,
  CameraStyleIdSchema,
  CameraTransitionIdSchema,
  CounterSignSpecSchema,
  DeliveryModeIdSchema,
  EyeExpressionIdSchema,
  FaceFxIdSchema,
  KosanMonitorScreenSpecSchema,
  LightingPresetIdSchema,
  MouthExpressionIdSchema,
  PoseIdSchema,
  PropIdSchema,
  SceneIdSchema,
  SfxIdSchema,
  SfxTriggerSchema,
  SurfacePropSpecSchema,
  UiOverlaySchema,
} from '../engine/schema/timeline.schema';

export const FacePatchSchema = z.object({
  eyes: EyeExpressionIdSchema.optional(),
  brows: BrowExpressionIdSchema.optional(),
  mouth: MouthExpressionIdSchema.optional(),
  fx: FaceFxIdSchema.optional(),
  autoBlink: z.boolean().optional(),
});
export type FacePatch = z.infer<typeof FacePatchSchema>;

export const ActorPatchSchema = z.object({
  pose: PoseIdSchema.optional(),
  posture: BasePostureIdSchema.optional(),
  acting: ActingIdSchema.optional(),
  prop: PropIdSchema.optional(),
  leftProp: PropIdSchema.optional(),
  phoneGlowFace: z.boolean().optional(),
  face: FacePatchSchema.optional(),
  lookAtCamera: z.boolean().optional(),
  headPitchRad: z.number().min(-0.8).max(0.8).optional(),
  headYawRad: z.number().min(-1.2).max(1.2).optional(),
  mouthAmplitudeScale: z.number().min(0.1).max(1.2).optional(),
  visible: z.boolean().optional(),
  slotOverride: ActorSlotIdSchema.nullable().optional(),
  walkFromSlot: ActorSlotIdSchema.optional(),
  hairStyle: z.enum(['default', 'cepak']).optional(),
});
export type ActorPatch = z.infer<typeof ActorPatchSchema>;

export const StageStatePatchSchema = z.object({
  surfaceProps: z.array(SurfacePropSpecSchema).max(10).optional(),
  tentCard: CounterSignSpecSchema.nullable().optional(),
  popupBadge: CounterSignSpecSchema.nullable().optional(),
  scannerActive: z.boolean().optional(),
  hideQrisStand: z.boolean().optional(),
  doorState: z.enum(['closed', 'opening', 'open']).optional(),
  donationJar: z.boolean().optional(),
  parkingSignVisible: z.boolean().optional(),
  cashOnlySign: z.boolean().optional(),
  nightMode: z.boolean().optional(),
  monitorScreen: KosanMonitorScreenSpecSchema.nullable().optional(),
  electricFlicker: z.boolean().optional(),
});
export type StageStatePatch = z.infer<typeof StageStatePatchSchema>;

export const TwistBeatConfigSchema = z.object({
  reliefDurationSec: z.number().min(0.8).max(1.0).default(0.85),
  reliefCamera: CameraPresetIdSchema.optional(),
  reliefCameraRole: CameraRoleIdSchema.optional(),
  reliefLighting: LightingPresetIdSchema.optional(),
  reliefTargetEyes: EyeExpressionIdSchema.optional(),
  reliefActorPose: PoseIdSchema.optional(),
  triggerSfx: SfxIdSchema.default('error_beep'),
  triggerSfxVolume: z.number().min(0).max(1.5).default(0.72),
  payoffCamera: CameraPresetIdSchema.optional(),
  payoffCameraRole: CameraRoleIdSchema.optional(),
  payoffLighting: LightingPresetIdSchema.optional(),
  payoffTransition: z.enum(['hard_cut', 'whip_pan']).default('whip_pan'),
  payoffActors: z.record(z.string(), ActorPatchSchema).optional(),
  payoffStageState: StageStatePatchSchema.nullable().optional(),
  payoffUiOverlay: UiOverlaySchema.optional(),
});
export type TwistBeatConfig = z.infer<typeof TwistBeatConfigSchema>;

export const ShotPatchSchema = z.object({
  idSuffix: z.string().min(1).optional(),
  durationSec: z.number().positive().optional(),
  ratio: z.number().positive().max(1).optional(),
  deliveryType: BeatDeliveryTypeSchema.optional(),
  tags: z.array(BeatTagSchema).optional(),
  transition: CameraTransitionIdSchema.optional(),
  lipSync: z.boolean().optional(),
  audioEffect: AudioEffectIdSchema.optional(),
  scene: SceneIdSchema.optional(),
  lighting: LightingPresetIdSchema.optional(),
  camera: CameraPresetIdSchema.optional(),
  cameraRole: CameraRoleIdSchema.optional(),
  cameraOverride: CameraOverrideSchema.optional(),
  bgmTrack: BgmIdSchema.optional(),
  subtitle: z.string().max(120).optional(),
  stageState: StageStatePatchSchema.nullable().optional(),
  actors: z.record(z.string(), ActorPatchSchema).optional(),
  onlyActors: z.array(z.string()).optional(),
  hideActors: z.array(z.string()).optional(),
  uiOverlay: UiOverlaySchema.optional(),
  hookBanner: z.string().max(40).optional(),
  commentPrompt: z.string().max(120).optional(),
  sfx: z.array(SfxTriggerSchema).optional(),
});
export type ShotPatch = z.infer<typeof ShotPatchSchema>;

export const HoldTailSchema = ShotPatchSchema.extend({
  durationSec: z.number().positive().default(1.15),
  id: z.string().min(1).optional(),
});
export type HoldTailSpec = z.infer<typeof HoldTailSchema>;

export const StoryboardBeatSchema = ShotPatchSchema.extend({
  shots: z.array(ShotPatchSchema).min(1).optional(),
  holdTail: HoldTailSchema.optional(),
  twistBeat: TwistBeatConfigSchema.optional(),
});
export type StoryboardBeatSpec = z.infer<typeof StoryboardBeatSchema>;

export const StoryboardSchema = z.object({
  episodeId: z.string().min(1),
  title: z.string().min(1),
  deliveryMode: DeliveryModeIdSchema.default('inner_monologue_4th_wall'),
  clipType: z.enum(['episode', 'story_60s', 'test_clip']).default('episode'),
  cameraStyle: CameraStyleIdSchema.default('classic'),
  abtGate: AbtGateSchema.optional(),
  fps: z.number().int().positive().default(30),
  width: z.number().int().positive().default(1080),
  height: z.number().int().positive().default(1920),
  scene: SceneIdSchema,
  bgm: z
    .object({
      track: BgmIdSchema.default('minimarket_lo_fi'),
      volume: z.number().min(0).max(1).default(0.14),
    })
    .default({}),
  actors: z.array(ActorCastSchema).min(1),
  initialActors: z.record(z.string(), ActorPatchSchema).optional(),
  initialStageState: StageStatePatchSchema.optional(),
  beats: z.record(z.string(), StoryboardBeatSchema),
});
export type Storyboard = z.infer<typeof StoryboardSchema>;
