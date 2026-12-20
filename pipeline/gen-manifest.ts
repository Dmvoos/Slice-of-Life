import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  ActingIdSchema,
  ActorAccessoryIdSchema,
  ActorSlotIdSchema,
  ActorVariantIdSchema,
  AudioEffectIdSchema,
  BasePostureIdSchema,
  BeatDeliveryTypeSchema,
  BeatTagSchema,
  BgmIdSchema,
  BrowExpressionIdSchema,
  CameraPresetIdSchema,
  CameraRoleIdSchema,
  CameraTransitionIdSchema,
  DeliveryModeIdSchema,
  EyeExpressionIdSchema,
  FaceFxIdSchema,
  LightingPresetIdSchema,
  MouthExpressionIdSchema,
  PoseIdSchema,
  PropIdSchema,
  SceneIdSchema,
  SfxIdSchema,
  SurfacePropAnimSchema,
  SurfaceSlotIdSchema,
} from '../engine/schema/timeline.schema';
import { STAGE_MANIFESTS } from '../engine/three/sets/stageManifest';
import { ROOT } from './paths';

/**
 * Generates compact MANIFEST.txt AND machine-readable stage_manifests/*.json
 * directly from Zod schema enums + STAGE_MANIFESTS.
 */
function main() {
  const sections: [string, readonly string[]][] = [
    ['DELIVERY_MODES', DeliveryModeIdSchema.options],
    ['DELIVERY_TYPES', BeatDeliveryTypeSchema.options],
    ['BEAT_TAGS', BeatTagSchema.options],
    ['CAMERA_TRANSITIONS', CameraTransitionIdSchema.options],
    ['AUDIO_EFFECTS', AudioEffectIdSchema.options],
    ['SCENES', SceneIdSchema.options],
    ['SLOTS', ActorSlotIdSchema.options],
    ['BASE_POSTURES', BasePostureIdSchema.options],
    ['ACTING_LAYERS', ActingIdSchema.options],
    ['VARIANTS', ActorVariantIdSchema.options],
    ['ACCESSORIES', ActorAccessoryIdSchema.options],
    ['POSES', PoseIdSchema.options],
    ['PROPS', PropIdSchema.options],
    ['EYES', EyeExpressionIdSchema.options],
    ['BROWS', BrowExpressionIdSchema.options],
    ['MOUTH', MouthExpressionIdSchema.options],
    ['FACE_FX', FaceFxIdSchema.options],
    ['CAMERA_ROLES', CameraRoleIdSchema.options],
    ['CAMERAS', CameraPresetIdSchema.options],
    ['LIGHTING', LightingPresetIdSchema.options],
    ['SFX', SfxIdSchema.options],
    ['BGM', BgmIdSchema.options],
    ['SURFACE_SLOTS', SurfaceSlotIdSchema.options],
    ['SURFACE_ANIM', SurfacePropAnimSchema.options],
  ];

  const lines = [
    '# AUTO-GENERATED MANIFEST (Run `npm run manifest` after editing engine/schema/timeline.schema.ts)',
    '',
    ...sections.map(([label, values]) => `${label}: ${values.join(', ')}`),
    '',
    'STAGE_MANIFESTS: stage_manifests/kasir_minimarket.stage_manifest.json, stage_manifests/luar_minimarket.stage_manifest.json, stage_manifests/barbershop.stage_manifest.json, stage_manifests/stage_warteg.stage_manifest.json, stage_manifests/stage_kafe.stage_manifest.json, stage_manifests/stage_kosan.stage_manifest.json',
    '',
    'UI_OVERLAYS:',
    '  - { type: "none" }',
    '  - { type: "glass_bpm_card", title, fromBpm, toBpm, subtitle?, secondaryBadge?, accent: "danger"|"warn"|"calm" }',
    '  - { type: "glass_signal_toast", networkLabel, statusText, bars: 0..4, accent }',
    '  - { type: "glass_embarrassment_meter", label, fromPercent, toPercent, tag? }',
    '  - { type: "glass_overthinking_card", header, lines: string[1..3], theme?: "dark"|"light"|"danger" }',
    '  - { type: "glass_anchor_punchline", kicker?, headline, highlightWord?, theme? }',
    '  - { type: "phone_receipt_insert", theme?: "success"|"danger"|"warn"|"info", statusHeader?, merchantName?, amountLabel?, totalAmount, itemsLabel?, items?, messageBody?, footerNote?, footerBadge? }  (MIN DISPLAY >= 2.5s)',
  ];

  const outPath = path.join(ROOT, 'MANIFEST.txt');
  fs.writeFileSync(outPath, lines.join('\n') + '\n');

  const smDir = path.join(ROOT, 'stage_manifests');
  fs.mkdirSync(smDir, { recursive: true });
  for (const [sceneId, manifest] of Object.entries(STAGE_MANIFESTS)) {
    const smPath = path.join(smDir, `${sceneId}.stage_manifest.json`);
    fs.writeFileSync(smPath, JSON.stringify(manifest, null, 2) + '\n');
  }

  console.log(`[Manifest] Generated ${outPath} (${lines.join('\n').length} bytes) + ${Object.keys(STAGE_MANIFESTS).length} stage_manifests/*.json.`);
}

main();
