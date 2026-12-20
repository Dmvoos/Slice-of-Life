import { z } from 'zod';

// ============================================================================
// CLOSED SEMANTIC MANIFESTS (Universal Slice-of-Life Animation Engine v2.1)
// ============================================================================

export const SceneIdSchema = z.enum([
  'kasir_minimarket',
  'luar_minimarket',
  'barbershop',
  'stage_warteg',
  'stage_kafe',
  'stage_kosan',
]);
export type SceneId = z.infer<typeof SceneIdSchema>;

export const ActorSlotIdSchema = z.enum([
  'depan_kasir',
  'belakang_kasir',
  'antrean_1',
  'antrean_2',
  'pintu_dalam_keluar',
  'pintu_luar',
  'trotoar_tengah',
  'area_tukang_parkir',
  'kursi_barber',
  'samping_kursi_barber',
  'sofa_tunggu_barber',
  'sofa_tunggu_barber_2',
  'pintu_barber',
  'slot_hero_sit',
  'slot_neighbor_sit',
  'slot_ibu_warteg',
  'slot_kafe_hero',
  'slot_kafe_barista',
  'slot_kafe_antrean',
  'slot_kafe_antrean_2',
  'slot_kafe_antrean_3',
  'slot_kosan_desk',
  'slot_kosan_bed',
  'slot_kosan_center',
  'slot_kosan_door',
]);
export type ActorSlotId = z.infer<typeof ActorSlotIdSchema>;

export const ActorVariantIdSchema = z.enum([
  'hero_default',
  'hero_raka_v2',
  'hero_casual_kaos',
  'kasir_rompi',
  'pekerja_kantor',
  'driver_ojol',
  'tukang_parkir',
  'figuran_hoodie',
  'figuran_kemeja',
  'figuran_ibu',
  'ibu_warteg',
  'barista_kafe',
  'tukang_cukur',
]);
export type ActorVariantId = z.infer<typeof ActorVariantIdSchema>;

export const ActorAccessoryIdSchema = z.enum([
  'lanyard',
  'wristwatch',
  'nametag',
  'apron_trim',
  'sling_bag',
  'rompi_neon',
  'peluit',
  'barber_cape',
  'barber_apron',
  'warteg_apron',
  'kafe_apron',
  'kerudung',
]);
export type ActorAccessoryId = z.infer<typeof ActorAccessoryIdSchema>;

export const DeliveryModeIdSchema = z.enum([
  'inner_monologue_4th_wall',
  'pure_diegetic',
  'third_person_narrator',
]);
export type DeliveryModeId = z.infer<typeof DeliveryModeIdSchema>;

export const BeatDeliveryTypeSchema = z.enum([
  'raka_spoken',
  'raka_inner',
  'raka_fourth_wall',
  'counterpart_spoken',
  'silent_action',
]);
export type BeatDeliveryType = z.infer<typeof BeatDeliveryTypeSchema>;

export const AudioEffectIdSchema = z.enum(['none', 'inner_monologue']);
export type AudioEffectId = z.infer<typeof AudioEffectIdSchema>;

export const BasePostureIdSchema = z.enum(['standing', 'sitting', 'walking', 'riding']);
export type BasePostureId = z.infer<typeof BasePostureIdSchema>;

export const ActingIdSchema = z.enum([
  'none',
  'micro_tremble',
  'frozen_tension',
  'glance_side',
  'check_pocket',
  'open_empty_wallet',
  'nod_awkward',
  'comedic_freeze',
  'look_at_camera',
  'fourth_wall_stare',
  'point_forward',
  'focus_monitor',
  'sigh_heavy',
  'head_shake_doubt',
  'listen_side_wall',
  'realization_turn_door',
  'mumble_self_talk',
  // v5.0 Organic Comedy Motion acting primitives (safe on sitting & standing)
  'shock_recoil',
  'double_take',
  'facepalm_slump',
  'plead_hands',
  'smug_lean',
  'shrug_helpless',
  'lean_in_curious',
]);
export type ActingId = z.infer<typeof ActingIdSchema>;

export const CameraRoleIdSchema = z.enum([
  'establishing_wide',
  'hero_medium',
  'hero_closeup_tension',
  'counterpart_reaction',
  'pressure_group',
  'twist_reveal',
]);
export type CameraRoleId = z.infer<typeof CameraRoleIdSchema>;

export const BeatTagSchema = z.enum([
  'dramatic_pause',
  'comedic_timing',
  'plot_twist',
  'irony',
  'false_relief',
  'visual_payoff',
  'closing_cta',
]);
export type BeatTag = z.infer<typeof BeatTagSchema>;

export const CameraTransitionIdSchema = z.enum(['cut', 'hard_cut', 'whip_pan']);
export type CameraTransitionId = z.infer<typeof CameraTransitionIdSchema>;

export const AbtGateSchema = z.object({
  inMediasRes0to3s: z.boolean(),
  abtStructure: z.object({
    andSituationDesire: z.string().min(1),
    butMicroObstacle: z.string().min(1),
    thereforeReaction: z.string().min(1),
  }),
  ironyOrOpenEnding: z.boolean(),
  noPreachyMoral: z.boolean(),
});
export type AbtGate = z.infer<typeof AbtGateSchema>;

export const PoseIdSchema = z.enum([
  'idle',
  'idle_tunggu',
  'jalan',
  'lihat_hp_kaget',
  'panik_pegang_hp',
  'angkat_hp_cari_sinyal',
  'garuk_kepala',
  'nunjuk',
  'nunduk_malu',
  'tangan_di_pinggang',
  'pegang_dompet',
  'cek_saku_kosong',
  'dilema_tegang',
  'melambaikan_tangan',
  'terkejut_mundur',
  'taruh_kopi',
  'sopan_buru_buru',
  'tolak_halus',
  'kasir_scan',
  'kasir_geser_barang',
  'tap_qris',
  'cek_jam_tangan',
  'antre_melotot',
  'pegang_hp_syok',
  'duduk_cukur',
  'duduk_kaku_cukur',
  'pegang_clipper_cukur',
  'suap_taruh_sendok',
]);
export type PoseId = z.infer<typeof PoseIdSchema>;

export const PropIdSchema = z.enum([
  'none',
  'smartphone_loading',
  'smartphone_error',
  'smartphone_qris',
  'smartphone_5g_green',
  'smartphone_receipt',
  'dompet',
  'dompet_kosong',
  'uang_tunai',
  'uang_2000',
  'toples_donasi',
  'kartu_member',
  'kunci_motor',
  'kunci_dan_kantong',
  'peluit_parkir',
  'struk_kertas',
  'kopi',
  'minuman_kaleng',
  'roti',
  'cokelat',
  'scanner_gun',
  'keranjang_belanja',
  'kantong_belanja',
  'kantong_belanja_kecil',
  'hair_clipper',
  'barber_scissors',
  'barber_comb',
  'spray_bottle',
  'hand_mirror',
  'piring_nasi_lauk',
  'piring_nasi_kosong',
  'sendok_makan',
  'es_teh_manis',
  'toples_kerupuk',
  'uang_15000',
  'stiker_cash_only',
  'cup_kopi_regular',
  'cup_kopi_less_ice',
  'cup_kopi_large',
  'papan_promo_kafe',
  'mesin_edc',
  'cup_mie_instan',
  'mug_kopi_kos',
  'kertas_tagihan_kos',
  'laptop_terbuka',
]);
export type PropId = z.infer<typeof PropIdSchema>;

export const EyeExpressionIdSchema = z.enum([
  'neutral',
  'panic_wide',
  'deadpan',
  'deadpan_glance_up',
  'squint_sus',
  'awkward_smile',
  'shocked_dots',
  'pleading',
  'side_eye_left',
  'side_eye_right',
  // v5.0 Semi-Anime 3D Comedy eyes
  'happy_arc',
  'sparkle_hope',
  'squint_sharp',
  'blank_void',
]);
export type EyeExpressionId = z.infer<typeof EyeExpressionIdSchema>;

export const BrowExpressionIdSchema = z.enum([
  'neutral',
  'worried',
  'flat',
  'angry',
  'raised',
  // v5.0 Asymmetric & smug brows
  'skeptic_left',
  'skeptic_right',
  'smug_arch',
]);
export type BrowExpressionId = z.infer<typeof BrowExpressionIdSchema>;

export const MouthExpressionIdSchema = z.enum([
  'auto_lipsync',
  'closed_neutral',
  'awkward_grin',
  'open_gasp',
  'flat_line',
  'wavy_panic',
  // v5.0 Expressive comedy mouths
  'smirk_pede',
  'grit_teeth',
  'jaw_drop',
  'pout',
]);
export type MouthExpressionId = z.infer<typeof MouthExpressionIdSchema>;

export const FaceFxIdSchema = z.enum([
  'none',
  'sweat_drop',
  'sweat_flood',
  'dark_gloom',
  'blush_embarrassed',
  // v5.0 Clean semi-anime comic FX
  'anger_vein',
  'sparkle_aura',
]);
export type FaceFxId = z.infer<typeof FaceFxIdSchema>;

export const CameraPresetIdSchema = z.enum([
  'wide_establish',
  'wide_walk_out',
  'medium_hero',
  'closeup_face_panic',
  'slow_zoom_in_eyes',
  'over_shoulder_hp',
  'kasir_deadpan',
  'queue_pressure',
  'dutch_tilt_chaos',
  'outdoor_wide_exit',
  'outdoor_parkir_gratis',
  'outdoor_phone_green',
  'outdoor_punchline_shock',
  'dolly_in_establish',
  'ots_kasir_tight',
  'kasir_push_in',
  'whip_pan_queue',
  'closeup_hero_sweat',
  'low_angle_kasir',
  'ecu_hero_eyes',
  'flash_queue_glare',
  'crash_zoom_kasir',
  'hero_gloom_freeze',
  'dutch_tilt_qris',
  'outdoor_exit_walk',
  'macro_insert_hp',
  'outdoor_phone_pov_pullback',
  'barber_wide_establish',
  'barber_mirror_ots',
  'barber_closeup_hero',
  'barber_closeup_npc',
  'barber_punchline_reveal',
  // v5.0 Next-Gen Barbershop Lokal Terang & Pop (13 new cameras = 18 total)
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
  'warteg_fourth_wall_stare',
  'warteg_point_ots',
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
  // v5.0 Kosan 2-character social interaction cameras (Warteg DNA)
  'kosan_two_shot_door',
  'kosan_two_shot_desk_friend',
  'kosan_ots_hero_to_door',
  'kosan_ots_door_to_hero',
  'kosan_door_counterpart_tight',
  // v7.1 Kosan calibrated safe framing presets (ep-021+, derived from ep-020 overrides)
  'kosan_hook_pullout_safe',
  'kosan_low_angle_door_balanced',
  'kosan_door_counterpart_gesture',
  'kosan_monitor_screen_clean',
  'kosan_desk_cup_speaker',
]);
export type CameraPresetId = z.infer<typeof CameraPresetIdSchema>;

export const LightingPresetIdSchema = z.enum([
  // Standard Mood Preset Dictionary (v2.2)
  'bright_minimarket',
  'warm_warteg',
  'warm_kafe',
  'warm_barbershop',
  'golden_hour_kosan',
  'night_kosan',
  'tense_dilemma',
  'panic_peak',
  'outdoor_parking',
  'comedic_freeze',
  // Legacy presets kept for full episode backward compatibility
  'minimarket_normal',
  'dramatic_spotlight',
  'panic_red_pulse',
  'freeze_awkward',
  'outdoor_daylight',
  'pressure_vignette',
  'interrogation_spotlight',
  'outdoor_phone_glow',
]);
export type LightingPresetId = z.infer<typeof LightingPresetIdSchema>;

export const SfxIdSchema = z.enum([
  'heartbeat_loud',
  'vine_boom',
  'whoosh_fast',
  'error_beep',
  'glass_pop',
  'crickets_awkward',
  'riser_tension',
  'scanner_beep',
  'chime_relief',
  'door_chime',
  'whip_pan',
  'thud_soft',
  'clock_tick',
  'qris_notif_ting',
  'door_slide_open',
  'phone_glow_hum',
  'pop_ui',
  'dehem_antrean',
  'peluit_priit',
  'clipper_buzz',
  'scissors_snip',
  'tape_rewind',
  'mouse_click_soft',
  'electric_hum',
  'door_creak_wood',
  'electric_spark_short',
]);
export type SfxId = z.infer<typeof SfxIdSchema>;

export const BgmIdSchema = z.enum([
  'none',
  'minimarket_lo_fi',
  'tension_drone',
  'epic_panic',
]);
export type BgmId = z.infer<typeof BgmIdSchema>;

// ============================================================================
// UNIVERSAL STAGE / SURFACE PROP SYSTEM (Data-Driven Table & Counter Slots)
// ============================================================================

export const SurfaceSlotIdSchema = z.enum([
  'counter_center',
  'counter_left',
  'counter_right',
  'counter_far_left',
  'counter_far_right',
  'table_hero_plate',
  'table_hero_drink',
  'table_hero_cash',
  'table_center_kerupuk',
  'table_neighbor_plate',
  'table_neighbor_drink',
  'etalase_cash_only',
  'kafe_counter_left',
  'kafe_counter_center',
  'kafe_counter_right',
  'kafe_counter_far_right',
  'kosan_desk_left',
  'kosan_desk_center',
  'kosan_desk_right',
  'kosan_desk_far_right',
  'kosan_nightstand',
  'barber_trolley_left',
  'barber_trolley_center',
  'barber_trolley_right',
  'barber_console_center',
]);
export type SurfaceSlotId = z.infer<typeof SurfaceSlotIdSchema>;

export const SurfacePropAnimSchema = z.enum([
  'none',
  'place_down',
  'slide_from_npc',
  'slide_from_hero',
  'pop',
]);
export type SurfacePropAnim = z.infer<typeof SurfacePropAnimSchema>;

export const SurfacePropSpecSchema = z.object({
  slot: SurfaceSlotIdSchema,
  prop: PropIdSchema,
  anim: SurfacePropAnimSchema.optional(),
  rotationY: z.number().optional(),
  scale: z.number().min(0.4).max(2.5).optional(),
  offset: z.tuple([z.number(), z.number(), z.number()]).optional(),
});
export type SurfacePropSpec = z.infer<typeof SurfacePropSpecSchema>;

export const CounterSignSpecSchema = z.object({
  topBadge: z.string().max(22),
  headline: z.string().max(20),
  subheadline: z.string().max(20).optional(),
  accent: z.enum(['danger', 'warn', 'calm', 'info']).optional(),
});
export type CounterSignSpec = z.infer<typeof CounterSignSpecSchema>;

export const KosanMonitorRowSchema = z.object({
  label: z.string().max(36),
  value: z.string().max(20),
  color: z.string().max(16).optional(),
});
export type KosanMonitorRow = z.infer<typeof KosanMonitorRowSchema>;

export const KosanMonitorScreenSpecSchema = z.object({
  headerTime: z.string().max(40).optional(),
  wifiStatus: z.string().max(32).optional(),
  fileName: z.string().max(36).optional(),
  balanceLabel: z.string().max(36).optional(),
  balanceValue: z.string().max(24).optional(),
  rows: z.array(KosanMonitorRowSchema).min(1).max(5).optional(),
  highlightRowIndex: z.number().int().min(0).max(4).optional(),
  chatSender: z.string().max(32).optional(),
  chatLines: z.array(z.string().max(34)).min(1).max(3).optional(),
  chatStatus: z.string().max(32).optional(),
  musicTitle: z.string().max(32).optional(),
  musicSubtitle: z.string().max(32).optional(),
});
export type KosanMonitorScreenSpec = z.infer<typeof KosanMonitorScreenSpecSchema>;

export const StageStateSchema = z.object({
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
export type StageState = z.infer<typeof StageStateSchema>;

// Legacy alias kept optional so any older timeline still parses cleanly
export const CounterStateSchema = z.object({
  hasKopi: z.boolean().optional(),
  kopiPlaceIn: z.boolean().optional(),
  hasRoti: z.boolean().optional(),
  rotiSlideIn: z.boolean().optional(),
  hasPulsaBadge: z.boolean().optional(),
  hasCokelat: z.boolean().optional(),
  cokelatSlideIn: z.boolean().optional(),
  scannerLaser: z.boolean().optional(),
  showTentCard: z.boolean().optional(),
});
export type CounterState = z.infer<typeof CounterStateSchema>;

// ============================================================================
// EDITORIAL GLASSMORPHISM UI & UNIVERSAL PHONE SCREEN OVERLAY SCHEMAS
// ============================================================================

export const ReceiptLineItemSchema = z.object({
  name: z.string().max(32),
  price: z.string().max(18),
  isPromo: z.boolean().optional(),
});
export type ReceiptLineItem = z.infer<typeof ReceiptLineItemSchema>;

export const PhoneScreenThemeSchema = z.enum(['success', 'danger', 'warn', 'info']);
export type PhoneScreenTheme = z.infer<typeof PhoneScreenThemeSchema>;

export const UiOverlaySchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('none') }),
  z.object({
    type: z.literal('glass_bpm_card'),
    title: z.string().max(28),
    fromBpm: z.number().min(50).max(220),
    toBpm: z.number().min(50).max(220),
    subtitle: z.string().max(42).optional(),
    secondaryBadge: z.string().max(32).optional(),
    accent: z.enum(['danger', 'warn', 'calm']).default('danger'),
  }),
  z.object({
    type: z.literal('glass_signal_toast'),
    networkLabel: z.string().max(20),
    statusText: z.string().max(36),
    bars: z.number().int().min(0).max(4),
    accent: z.enum(['danger', 'warn', 'calm']).default('danger'),
  }),
  z.object({
    type: z.literal('glass_embarrassment_meter'),
    label: z.string().max(28),
    fromPercent: z.number().min(0).max(100),
    toPercent: z.number().min(0).max(100),
    tag: z.string().max(28).optional(),
  }),
  z.object({
    type: z.literal('glass_overthinking_card'),
    header: z.string().max(30),
    lines: z.array(z.string().max(44)).min(1).max(3),
    theme: z.enum(['dark', 'light', 'danger']).optional(),
  }),
  z.object({
    type: z.literal('glass_anchor_punchline'),
    kicker: z.string().max(28).optional(),
    headline: z.string().max(34),
    highlightWord: z.string().max(18).optional(),
    theme: z.enum(['dark', 'light', 'danger']).optional(),
  }),
  // Universal Macro Phone Screen Insert (supports success receipt, failed payment, low balance, chat/alert)
  z.object({
    type: z.literal('phone_receipt_insert'),
    theme: PhoneScreenThemeSchema.optional(),
    statusHeader: z.string().max(32).optional(),
    merchantName: z.string().max(32).optional(),
    amountLabel: z.string().max(32).optional(),
    totalAmount: z.string().max(20),
    itemsLabel: z.string().max(32).optional(),
    items: z.array(ReceiptLineItemSchema).max(6).optional(),
    messageBody: z.string().max(140).optional(),
    footerNote: z.string().max(44).optional(),
    footerBadge: z.string().max(18).optional(),
  }),
]);
export type UiOverlay = z.infer<typeof UiOverlaySchema>;

// ============================================================================
// ACTOR STATE & BEAT TIMELINE SCHEMAS
// ============================================================================

export const FaceStateSchema = z.object({
  eyes: EyeExpressionIdSchema.default('neutral'),
  brows: BrowExpressionIdSchema.default('neutral'),
  mouth: MouthExpressionIdSchema.default('auto_lipsync'),
  fx: FaceFxIdSchema.default('none'),
  autoBlink: z.boolean().optional(),
});
export type FaceState = z.infer<typeof FaceStateSchema>;

export const ActorBeatStateSchema = z.object({
  pose: PoseIdSchema.default('idle'),
  posture: BasePostureIdSchema.optional(),
  acting: ActingIdSchema.optional(),
  prop: PropIdSchema.default('none'),
  leftProp: PropIdSchema.optional(),
  phoneGlowFace: z.boolean().optional(),
  face: FaceStateSchema.default({}),
  lookAtCamera: z.boolean().default(false),
  headPitchRad: z.number().min(-0.8).max(0.8).optional(),
  headYawRad: z.number().min(-1.2).max(1.2).optional(),
  mouthAmplitudeScale: z.number().min(0.1).max(1.2).optional(),
  visible: z.boolean().default(true),
  slotOverride: ActorSlotIdSchema.optional(),
  walkFromSlot: ActorSlotIdSchema.optional(),
  hairStyle: z.enum(['default', 'cepak']).optional(),
});
export type ActorBeatState = z.infer<typeof ActorBeatStateSchema>;

export const SfxTriggerSchema = z.object({
  id: SfxIdSchema,
  atOffsetSec: z.number().min(-1.0).default(0),
  volume: z.number().min(0).max(1.5).default(0.75),
});
export type SfxTrigger = z.infer<typeof SfxTriggerSchema>;

export const ActorCastSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  variant: ActorVariantIdSchema,
  slot: ActorSlotIdSchema,
  accessories: z.array(ActorAccessoryIdSchema).optional(),
});
export type ActorCast = z.infer<typeof ActorCastSchema>;

export const Vec3Schema = z.tuple([z.number(), z.number(), z.number()]);

export const CameraStyleIdSchema = z.enum(['classic', 'rick_clips']);
export type CameraStyleId = z.infer<typeof CameraStyleIdSchema>;

export const CameraDofSchema = z.object({
  enabled: z.boolean().default(false),
  bokehScale: z.number().min(0).max(5).default(1.15),
  focusRange: z.number().min(0.2).max(20).default(2.8),
});
export type CameraDof = z.infer<typeof CameraDofSchema>;

export const CameraOverrideSchema = z.object({
  position: Vec3Schema.optional(),
  lookAt: Vec3Schema.optional(),
  focusAt: Vec3Schema.optional(),
  dollyEndPosition: Vec3Schema.optional(),
  dollyEndLookAt: Vec3Schema.optional(),
  orbitDeg: z.number().optional(),
  fov: z.number().min(15).max(75).optional(),
  fovEnd: z.number().min(15).max(75).optional(),
  focalLengthMm: z.number().min(18).max(135).optional(),
  focalLengthEndMm: z.number().min(18).max(135).optional(),
  rollRad: z.number().optional(),
  disableRoll: z.boolean().optional(),
  disableAutoDrift: z.boolean().optional(),
  snapDurationSec: z.number().min(0).optional(),
  postSnapCreep: z.number().min(0).optional(),
  easing: z
    .enum(['outCubic', 'outQuart', 'outExpo', 'inOutSine', 'inOutCubic', 'smoothstep'])
    .optional(),
  dof: CameraDofSchema.optional(),
});
export type CameraOverride = z.infer<typeof CameraOverrideSchema>;

export const TimelineBeatSchema = z.object({
  id: z.string().min(1),
  scene: SceneIdSchema.optional(),
  startSec: z.number().min(0),
  durationSec: z.number().positive(),
  postPauseSec: z.number().min(0).default(0),
  speaker: z.string().nullable().default(null),
  deliveryType: BeatDeliveryTypeSchema.optional(),
  tags: z.array(BeatTagSchema).optional(),
  transition: CameraTransitionIdSchema.optional(),
  lipSync: z.boolean().default(true),
  audioEffect: AudioEffectIdSchema.default('none'),
  audioFile: z.string().nullable().default(null),
  audioDurationSec: z.number().positive().optional(),
  // Per-frame (30fps) normalized mouth openness 0..1 extracted by Stasiun 2
  lipSyncEnvelope: z.array(z.number().min(0).max(1)).optional(),
  subtitle: z.string().max(120).optional(),
  lighting: LightingPresetIdSchema.default('minimarket_normal'),
  camera: CameraPresetIdSchema,
  cameraOverride: CameraOverrideSchema.optional(),
  bgmTrack: BgmIdSchema.optional(),
  stageState: StageStateSchema.optional(),
  counterState: CounterStateSchema.optional(), // Legacy fallback
  actorStates: z.record(z.string(), ActorBeatStateSchema),
  uiOverlay: UiOverlaySchema.default({ type: 'none' }),
  hookBanner: z.string().max(40).optional(),
  commentPrompt: z.string().max(120).optional(),
  sfx: z.array(SfxTriggerSchema).default([]),
});
export type TimelineBeat = z.infer<typeof TimelineBeatSchema>;

export const TimelineSchema = z.object({
  episodeId: z.string().min(1),
  title: z.string().min(1),
  deliveryMode: DeliveryModeIdSchema.default('inner_monologue_4th_wall'),
  clipType: z.enum(['episode', 'story_60s', 'test_clip']).default('episode'),
  cameraStyle: CameraStyleIdSchema.optional(),
  abtGate: AbtGateSchema.optional(),
  fps: z.number().int().positive().default(30),
  width: z.number().int().positive().default(1080),
  height: z.number().int().positive().default(1920),
  scene: SceneIdSchema,
  bgm: z
    .object({
      track: BgmIdSchema.default('minimarket_lo_fi'),
      volume: z.number().min(0).max(1).default(0.16),
    })
    .default({}),
  actors: z.array(ActorCastSchema).min(1),
  beats: z.array(TimelineBeatSchema).min(1),
});
export type Timeline = z.infer<typeof TimelineSchema>;

// ============================================================================
// STATION 1 -> STATION 2 CONTRACT (script.beats.json)
// ============================================================================

export const ScriptBeatInputSchema = z.object({
  id: z.string().min(1),
  role: z.string().min(1),
  speaker: z.string().nullable(),
  deliveryType: BeatDeliveryTypeSchema.optional(),
  tags: z.array(BeatTagSchema).optional(),
  voice: z.string().optional(),
  style: z.string().optional(),
  tempo: z.number().min(0.75).max(1.45).optional(),
  text: z.string(),
  subtitle: z.string().max(120).optional(),
  postPauseSec: z.number().min(0).default(0.12),
  silenceDurationSec: z.number().min(0).optional(),
});
export type ScriptBeatInput = z.infer<typeof ScriptBeatInputSchema>;

export const ScriptBeatsFileSchema = z.object({
  episodeId: z.string().min(1),
  title: z.string().min(1),
  deliveryMode: DeliveryModeIdSchema.default('inner_monologue_4th_wall'),
  clipType: z.enum(['episode', 'story_60s', 'test_clip']).default('episode'),
  abtGate: AbtGateSchema.optional(),
  defaultVoices: z.record(z.string(), z.string()),
  beats: z.array(ScriptBeatInputSchema).min(1),
});
export type ScriptBeatsFile = z.infer<typeof ScriptBeatsFileSchema>;

// ============================================================================
// STATION 2 -> STATION 3 CONTRACT (audio_manifest.json)
// ============================================================================

export const AudioManifestBeatSchema = z.object({
  id: z.string(),
  speaker: z.string().nullable(),
  deliveryType: BeatDeliveryTypeSchema.optional(),
  tags: z.array(BeatTagSchema).optional(),
  lipSync: z.boolean().default(true),
  audioEffect: AudioEffectIdSchema.default('none'),
  audioFile: z.string().nullable(),
  startSec: z.number().min(0),
  durationSec: z.number().positive(),
  postPauseSec: z.number().min(0),
  text: z.string(),
  subtitle: z.string().max(120).optional(),
  lipSyncEnvelope: z.array(z.number().min(0).max(1)),
});
export type AudioManifestBeat = z.infer<typeof AudioManifestBeatSchema>;

export const AudioManifestSchema = z.object({
  episodeId: z.string(),
  deliveryMode: DeliveryModeIdSchema.default('inner_monologue_4th_wall'),
  abtGate: AbtGateSchema.optional(),
  fps: z.number().int().positive().default(30),
  totalDurationSec: z.number().positive(),
  beats: z.array(AudioManifestBeatSchema),
});
export type AudioManifest = z.infer<typeof AudioManifestSchema>;
