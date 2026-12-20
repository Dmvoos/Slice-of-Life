import type {
  ActorSlotId,
  BasePostureId,
  CameraPresetId,
  CameraRoleId,
  LightingPresetId,
  PropId,
  SceneId,
  SurfaceSlotId,
} from '../../schema/timeline.schema';
import {
  KASIR_CAMERAS,
  KASIR_SLOTS,
  type CameraPresetConfig,
} from './KasirMinimarket';
import { LUAR_CAMERAS, LUAR_SLOTS } from './LuarMinimarket';
import { BARBERSHOP_CAMERAS, BARBERSHOP_SLOTS } from './Barbershop';
import { WARTEG_CAMERAS, WARTEG_SLOTS } from './Warteg';
import { KAFE_CAMERAS, KAFE_SLOTS } from './Kafe';
import { KOSAN_CAMERAS, KOSAN_SLOTS } from './Kosan';
import { SPATIAL_ANCHORS, ZONES, type ZoneSpec } from './spatialLayout';

export interface StageCharacterSlotSpec {
  slot_id: ActorSlotId;
  zone_id: string;
  default_posture: BasePostureId;
  position: [number, number, number];
  rotation_y: number;
  default_facing: string;
  bounding_box: [number, number, number];
  min_clearance_m: number;
}

export interface StageCameraRoleSpec {
  role: CameraRoleId;
  preset: CameraPresetId;
  alternates: CameraPresetId[];
  description: string;
  safe_headroom_px: number;
  occluder_free: boolean;
  uses_camera_shake: boolean;
}

export interface StagePropAnchorSpec {
  anchor_id: string;
  zone_id: string;
  tier: 'hero' | 'contextual';
  surface_slot?: SurfaceSlotId;
  stage_state_key?: string;
  position: [number, number, number];
  surface_height_y: number;
  rotation_y: number;
  bounding_box: [number, number, number];
  min_clearance_m: number;
  supported_props: PropId[];
  spatial_relation: string;
}

export interface StageMoodPresetSpec {
  mood_id: LightingPresetId;
  label: string;
  lighting_3point: string;
  practical_lights: string[];
  transition_duration_sec: number;
  vignette: number;
}

export interface StageManifest {
  stage_id: SceneId;
  alias: string;
  label: string;
  description: string;
  zones: ZoneSpec[];
  character_slots: StageCharacterSlotSpec[];
  camera_roles: Record<CameraRoleId, StageCameraRoleSpec>;
  prop_anchors: StagePropAnchorSpec[];
  mood_presets: Partial<Record<LightingPresetId, StageMoodPresetSpec>>;
  supported_cameras: CameraPresetId[];
}

function slotTransformToSpec(
  slotId: ActorSlotId,
  zoneId: string,
  defaultPosture: BasePostureId,
  pos: [number, number, number],
  rotY: number,
  facing: string,
  bbox: [number, number, number],
  minClearanceM: number,
): StageCharacterSlotSpec {
  return {
    slot_id: slotId,
    zone_id: zoneId,
    default_posture: defaultPosture,
    position: pos,
    rotation_y: rotY,
    default_facing: facing,
    bounding_box: bbox,
    min_clearance_m: minClearanceM,
  };
}

function cameraHasShake(cfg: CameraPresetConfig | undefined): boolean {
  return Boolean(cfg?.shakeAmp && cfg.shakeAmp > 0);
}

const KASIR_ANCHORS = SPATIAL_ANCHORS.filter((a) => a.scene === 'kasir_minimarket');
const LUAR_ANCHORS = SPATIAL_ANCHORS.filter((a) => a.scene === 'luar_minimarket');
const WARTEG_ANCHORS = SPATIAL_ANCHORS.filter((a) => a.scene === 'stage_warteg');
const KAFE_ANCHORS = SPATIAL_ANCHORS.filter((a) => a.scene === 'stage_kafe');
const KOSAN_ANCHORS = SPATIAL_ANCHORS.filter((a) => a.scene === 'stage_kosan');

export const STAGE_MANIFESTS: Record<SceneId, StageManifest> = {
  kasir_minimarket: {
    stage_id: 'kasir_minimarket',
    alias: 'minimarket',
    label: 'Kasir Minimarket (Indoor)',
    description:
      'Interior minimarket 360-derajat: meja kasir dengan POS/EDC/toples donasi, antrean di depan kulkas minuman berkaca, rak clutter belakang kasir, dan pintu kaca geser.',
    zones: Object.values(ZONES).filter((z) => z.scene === 'kasir_minimarket'),
    character_slots: [
      slotTransformToSpec(
        'depan_kasir',
        'zona_meja_kasir',
        'standing',
        KASIR_SLOTS.depan_kasir!.position,
        KASIR_SLOTS.depan_kasir!.rotationY,
        'Menghadap meja kasir (-Z)',
        [0.68, 1.89, 0.45],
        0.45,
      ),
      slotTransformToSpec(
        'belakang_kasir',
        'zona_meja_kasir',
        'standing',
        KASIR_SLOTS.belakang_kasir!.position,
        KASIR_SLOTS.belakang_kasir!.rotationY,
        'Menghadap pelanggan (+Z)',
        [0.62, 1.62, 0.42],
        0.4,
      ),
      slotTransformToSpec(
        'antrean_1',
        'zona_antrean',
        'standing',
        KASIR_SLOTS.antrean_1!.position,
        KASIR_SLOTS.antrean_1!.rotationY,
        'Menghadap ke arah kasir (-Z)',
        [0.64, 1.75, 0.45],
        0.75,
      ),
      slotTransformToSpec(
        'antrean_2',
        'zona_antrean',
        'standing',
        KASIR_SLOTS.antrean_2!.position,
        KASIR_SLOTS.antrean_2!.rotationY,
        'Menghadap ke arah kasir (-Z)',
        [0.6, 1.56, 0.45],
        0.75,
      ),
      slotTransformToSpec(
        'pintu_dalam_keluar',
        'zona_pintu_kaca',
        'walking',
        KASIR_SLOTS.pintu_dalam_keluar!.position,
        KASIR_SLOTS.pintu_dalam_keluar!.rotationY,
        'Menghadap pintu kaca keluar (+X)',
        [0.68, 1.89, 0.45],
        0.5,
      ),
    ],
    camera_roles: {
      establishing_wide: {
        role: 'establishing_wide',
        preset: 'wide_establish',
        alternates: ['dolly_in_establish', 'wide_walk_out'],
        description: 'Establishing kasir, meja transaksi, antrean, dan rak latar.',
        safe_headroom_px: 272,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(KASIR_CAMERAS.wide_establish),
      },
      hero_medium: {
        role: 'hero_medium',
        preset: 'medium_hero',
        alternates: ['over_shoulder_hp'],
        description: 'Medium shot MC di depan meja kasir, menjaga ruang baca bibir meja & prop tangan.',
        safe_headroom_px: 280,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(KASIR_CAMERAS.medium_hero),
      },
      hero_closeup_tension: {
        role: 'hero_closeup_tension',
        preset: 'closeup_hero_sweat',
        alternates: ['closeup_face_panic', 'dutch_tilt_chaos', 'ecu_hero_eyes', 'slow_zoom_in_eyes', 'dutch_tilt_qris'],
        description: 'Close-up ekspresi tegang MC dengan headroom bersih di bawah kartu UI atas.',
        safe_headroom_px: 272,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(KASIR_CAMERAS.closeup_hero_sweat),
      },
      counterpart_reaction: {
        role: 'counterpart_reaction',
        preset: 'kasir_deadpan',
        alternates: ['ots_kasir_tight', 'kasir_push_in', 'low_angle_kasir', 'crash_zoom_kasir'],
        description: 'Reaksi/dialog kasir dengan rak belakang padat clutter di background.',
        safe_headroom_px: 272,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(KASIR_CAMERAS.kasir_deadpan),
      },
      pressure_group: {
        role: 'pressure_group',
        preset: 'queue_pressure',
        alternates: ['whip_pan_queue', 'flash_queue_glare'],
        description: 'Shot antrean di depan etalase kulkas minuman berkaca menyala.',
        safe_headroom_px: 272,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(KASIR_CAMERAS.queue_pressure),
      },
      twist_reveal: {
        role: 'twist_reveal',
        preset: 'hero_gloom_freeze',
        alternates: ['closeup_hero_sweat', 'wide_walk_out'],
        description: 'Freeze komedi / pengungkapan reaksi di area kasir.',
        safe_headroom_px: 280,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(KASIR_CAMERAS.hero_gloom_freeze),
      },
    },
    prop_anchors: KASIR_ANCHORS.filter((a) => a.role !== 'actor').map((a) => ({
      anchor_id: a.id,
      zone_id: a.zoneId,
      tier: a.role === 'hero_prop' ? 'hero' : 'contextual',
      surface_slot: a.surfaceSlot,
      stage_state_key: a.id === 'anchor_toples_donasi' ? 'donationJar' : undefined,
      position: a.position,
      surface_height_y: a.surfaceHeightY,
      rotation_y: a.rotationY,
      bounding_box: a.boundingBox,
      min_clearance_m: a.minClearanceM,
      supported_props:
        a.id === 'anchor_toples_donasi'
          ? ['toples_donasi', 'uang_2000', 'struk_kertas']
          : a.surfaceSlot
            ? ['uang_2000', 'uang_tunai', 'minuman_kaleng', 'kopi', 'roti', 'cokelat', 'struk_kertas', 'kartu_member']
            : [],
      spatial_relation: a.spatialRelation,
    })),
    mood_presets: {
      bright_minimarket: {
        mood_id: 'bright_minimarket',
        label: 'Terang Minimarket Standar (5500K)',
        lighting_3point: 'Key hangat-netral 1.65 + Hemisphere 0.72 + Rim separator 1.25',
        practical_lights: ['neon_plafon_minimarket', 'cahaya_etalase_kulkas'],
        transition_duration_sec: 0.4,
        vignette: 0.22,
      },
      tense_dilemma: {
        mood_id: 'tense_dilemma',
        label: 'Dilema Tegang Fokus Kasir',
        lighting_3point: 'Key sejuk 1.22 + Spotlight kasir 7.5 + Rim biru 1.35',
        practical_lights: ['cahaya_etalase_kulkas_redup'],
        transition_duration_sec: 0.4,
        vignette: 0.42,
      },
      panic_peak: {
        mood_id: 'panic_peak',
        label: 'Puncak Panik Tanpa Flash Kasar',
        lighting_3point: 'Key redup 1.08 + Rim koral lembut 1.50 + Fill terkontrol',
        practical_lights: ['cahaya_etalase_kulkas_redup'],
        transition_duration_sec: 0.4,
        vignette: 0.46,
      },
      comedic_freeze: {
        mood_id: 'comedic_freeze',
        label: 'Deadpan Comedic Freeze',
        lighting_3point: 'Key kontras sedang + Rim pemisah siluet',
        practical_lights: ['neon_plafon_terkontrol'],
        transition_duration_sec: 0.4,
        vignette: 0.36,
      },
    },
    supported_cameras: Object.keys(KASIR_CAMERAS) as CameraPresetId[],
  },

  luar_minimarket: {
    stage_id: 'luar_minimarket',
    alias: 'parkiran',
    label: 'Luar Minimarket & Parkiran (Outdoor)',
    description:
      'Area depan toko luar ruangan: pintu kaca geser otomatis, kanopi 3-stripe, trotoar, barisan motor matic di marka parkir, papan berdiri "PARKIR GRATIS", dan slot Tukang Parkir.',
    zones: Object.values(ZONES).filter((z) => z.scene === 'luar_minimarket'),
    character_slots: [
      slotTransformToSpec(
        'pintu_luar',
        'zona_kanopi_trotoar',
        'walking',
        LUAR_SLOTS.pintu_luar!.position,
        LUAR_SLOTS.pintu_luar!.rotationY,
        'Keluar pintu menuju trotoar (+Z)',
        [0.68, 1.89, 0.45],
        0.45,
      ),
      slotTransformToSpec(
        'trotoar_tengah',
        'zona_kanopi_trotoar',
        'standing',
        LUAR_SLOTS.trotoar_tengah!.position,
        LUAR_SLOTS.trotoar_tengah!.rotationY,
        'Menghadap kamera (+Z)',
        [0.68, 1.89, 0.45],
        0.6,
      ),
      slotTransformToSpec(
        'area_tukang_parkir',
        'zona_papan_parkir',
        'standing',
        LUAR_SLOTS.area_tukang_parkir!.position,
        LUAR_SLOTS.area_tukang_parkir!.rotationY,
        'Menghadap MC & area motor (-X/+Z)',
        [0.64, 1.72, 0.45],
        0.55,
      ),
    ],
    camera_roles: {
      establishing_wide: {
        role: 'establishing_wide',
        preset: 'outdoor_wide_exit',
        alternates: ['outdoor_exit_walk'],
        description: 'Wide shot trotoar keluar pintu dengan deretan motor di latar belakang.',
        safe_headroom_px: 272,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(LUAR_CAMERAS.outdoor_wide_exit),
      },
      hero_medium: {
        role: 'hero_medium',
        preset: 'outdoor_punchline_shock',
        alternates: ['outdoor_wide_exit'],
        description: 'Medium shot MC di depan toko dan motor merah.',
        safe_headroom_px: 272,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(LUAR_CAMERAS.outdoor_punchline_shock),
      },
      hero_closeup_tension: {
        role: 'hero_closeup_tension',
        preset: 'hero_gloom_freeze',
        alternates: ['macro_insert_hp', 'outdoor_punchline_shock'],
        description: 'Close-up/medium reaksi pasrah MC di parkiran.',
        safe_headroom_px: 272,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(LUAR_CAMERAS.hero_gloom_freeze),
      },
      counterpart_reaction: {
        role: 'counterpart_reaction',
        preset: 'outdoor_phone_green',
        alternates: ['outdoor_parkir_gratis'],
        description: 'Reaksi eksternal di area luar toko.',
        safe_headroom_px: 272,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(LUAR_CAMERAS.outdoor_phone_green),
      },
      pressure_group: {
        role: 'pressure_group',
        preset: 'outdoor_phone_pov_pullback',
        alternates: ['outdoor_wide_exit'],
        description: 'Pull-back memperlihatkan lingkungan parkir di belakang MC.',
        safe_headroom_px: 272,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(LUAR_CAMERAS.outdoor_phone_pov_pullback),
      },
      twist_reveal: {
        role: 'twist_reveal',
        preset: 'outdoor_parkir_gratis',
        alternates: ['outdoor_wide_exit'],
        description: 'Reveal papan "PARKIR GRATIS" lengkap + Tukang Parkir + MC tanpa saling menutupi.',
        safe_headroom_px: 272,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(LUAR_CAMERAS.outdoor_parkir_gratis),
      },
    },
    prop_anchors: LUAR_ANCHORS.filter((a) => a.role !== 'actor').map((a) => ({
      anchor_id: a.id,
      zone_id: a.zoneId,
      tier: a.role === 'hero_prop' ? 'hero' : 'contextual',
      stage_state_key: a.id === 'anchor_papan_parkir_gratis' ? 'parkingSignVisible' : undefined,
      position: a.position,
      surface_height_y: a.surfaceHeightY,
      rotation_y: a.rotationY,
      bounding_box: a.boundingBox,
      min_clearance_m: a.minClearanceM,
      supported_props:
        a.id === 'anchor_papan_parkir_gratis'
          ? ['peluit_parkir', 'kunci_dan_kantong', 'dompet_kosong']
          : ['kunci_motor', 'kantong_belanja_kecil'],
      spatial_relation: a.spatialRelation,
    })),
    mood_presets: {
      outdoor_parking: {
        mood_id: 'outdoor_parking',
        label: 'Outdoor Parkiran Hangat & Langit Gradasi',
        lighting_3point: 'Key matahari sore hangat + Hemisphere langit/aspal + bayangan aspal tegas',
        practical_lights: ['lampu_soffit_kanopi', 'pantulan_kaca_toko'],
        transition_duration_sec: 0.4,
        vignette: 0.22,
      },
      comedic_freeze: {
        mood_id: 'comedic_freeze',
        label: 'Comedic Freeze Outdoor',
        lighting_3point: 'Key netral-dingin kontras sedang untuk punchline freeze',
        practical_lights: ['lampu_soffit_kanopi'],
        transition_duration_sec: 0.4,
        vignette: 0.36,
      },
    },
    supported_cameras: Object.keys(LUAR_CAMERAS) as CameraPresetId[],
  },

  barbershop: {
    stage_id: 'barbershop',
    alias: 'barbershop',
    label: 'Barbershop Abang Jaya — Lokal Terang & Pop (Indoor 360° + Storefront)',
    description:
      'Studio barbershop lokal terang berstandar next-gen PBR 360°: dinding keramik subway putih-krem dengan aksen teal-merah, etalase kaca depan jalanan cerah + barber pole berputar + pintu kaca beranimasi, 2 kursi cukur hidrolik proper, cermin backlit LED besar, troli alat cukur anti-floating, poster Katalog Gaya Rambut, papan Daftar Harga upsell, kipas dinding, dan bangku antrean sudut.',
    zones: [
      {
        id: 'zone_barber_chair',
        scene: 'barbershop',
        label: 'Zona Kursi Cukur Utama & Troli Alat',
        description: 'Kursi cukur hidrolik #1 (seat y=0.31m), posisi berdiri Mas Tukang Cukur, dan troli alat cukur 3 tingkat (top y=0.78m).',
        bounds: { min: [-1.75, 0, -1.55], max: [1.35, 3.2, 0.75] },
      },
      {
        id: 'zone_barber_waiting',
        scene: 'barbershop',
        label: 'Zona Bangku Antrean & Papan Daftar Harga',
        description: 'Bangku tunggu kulit karamel bentuk L (2 slot pelanggan antre), papan Daftar Harga & Add-On upsell, jam dinding, dan kipas dinding.',
        bounds: { min: [1.15, 0, -2.75], max: [3.15, 3.2, 0.75] },
      },
      {
        id: 'zone_barber_storefront',
        scene: 'barbershop',
        label: 'Zona Etalase Kaca Depan, Barber Pole & Pintu Masuk',
        description: 'Jendela kaca besar menghadap jalanan cerah, barber pole 3D berputar, dan pintu kaca beranimasi (doorState).',
        bounds: { min: [-3.15, 0, -2.55], max: [-1.45, 3.2, 2.25] },
      },
      {
        id: 'zone_barber_mirror',
        scene: 'barbershop',
        label: 'Zona Cermin Backlit LED & Konsol Depan',
        description: 'Cermin barbershop lebar dengan backlight LED hangat, meja konsol depan (top y=0.80m), handuk, dan toples Barbicide.',
        bounds: { min: [-2.25, 0, 2.15], max: [2.25, 3.2, 3.55] },
      },
    ],
    character_slots: [
      slotTransformToSpec(
        'kursi_barber',
        'zone_barber_chair',
        'sitting',
        BARBERSHOP_SLOTS.kursi_barber!.position,
        BARBERSHOP_SLOTS.kursi_barber!.rotationY,
        'Duduk di kursi cukur hidrolik utama (memakai barber_cape) menghadap cermin (+Z)',
        [0.68, 1.55, 0.66],
        0.55,
      ),
      slotTransformToSpec(
        'samping_kursi_barber',
        'zone_barber_chair',
        'standing',
        BARBERSHOP_SLOTS.samping_kursi_barber!.position,
        BARBERSHOP_SLOTS.samping_kursi_barber!.rotationY,
        'Mas Tukang Cukur berdiri di samping belakang kursi cukur utama',
        [0.64, 1.78, 0.48],
        0.55,
      ),
      slotTransformToSpec(
        'sofa_tunggu_barber',
        'zone_barber_waiting',
        'sitting',
        BARBERSHOP_SLOTS.sofa_tunggu_barber!.position,
        BARBERSHOP_SLOTS.sofa_tunggu_barber!.rotationY,
        'Pelanggan antre #1 duduk di bangku tunggu sudut kanan-belakang',
        [0.66, 1.54, 0.62],
        0.55,
      ),
      slotTransformToSpec(
        'sofa_tunggu_barber_2',
        'zone_barber_waiting',
        'sitting',
        BARBERSHOP_SLOTS.sofa_tunggu_barber_2!.position,
        BARBERSHOP_SLOTS.sofa_tunggu_barber_2!.rotationY,
        'Pelanggan antre #2 duduk di bangku tunggu sisi timur menghadap kursi cukur',
        [0.66, 1.54, 0.62],
        0.55,
      ),
      slotTransformToSpec(
        'pintu_barber',
        'zone_barber_storefront',
        'standing',
        BARBERSHOP_SLOTS.pintu_barber!.position,
        BARBERSHOP_SLOTS.pintu_barber!.rotationY,
        'Pelanggan berdiri masuk di depan pintu kaca etalase barat',
        [0.64, 1.74, 0.48],
        0.55,
      ),
    ],
    camera_roles: {
      establishing_wide: {
        role: 'establishing_wide',
        preset: 'barber_wide_establish',
        alternates: ['barber_two_shot_chair'],
        description:
          'Wide diorama cerah Barbershop Abang Jaya: Raka di kursi cukur, Mas Barber, troli alat, kaca depan jalanan, papan nama, katalog, dan bangku antrean.',
        safe_headroom_px: 340,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(BARBERSHOP_CAMERAS.barber_wide_establish),
      },
      hero_medium: {
        role: 'hero_medium',
        preset: 'barber_mirror_ots',
        alternates: [
          'barber_two_shot_chair',
          'barber_hero_orbit_smug',
          'barber_hair_tilt_reveal',
          'barber_ots_barber_to_hero',
          'barber_trolley_macro',
        ],
        description:
          'Medium 3/4 Mirror-POV wajah Raka berkain cukur dengan tepi troli di FG serta Mas Barber & interior terang di BG.',
        safe_headroom_px: 350,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(BARBERSHOP_CAMERAS.barber_mirror_ots),
      },
      hero_closeup_tension: {
        role: 'hero_closeup_tension',
        preset: 'barber_closeup_hero',
        alternates: [
          'barber_hook_pullout',
          'barber_hero_panic_dutch',
          'barber_vertigo_panic',
          'barber_hair_tilt_reveal',
        ],
        description: 'Close-up ekspresif Raka duduk di kursi cukur dengan headroom UI aman >= 350px.',
        safe_headroom_px: 360,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(BARBERSHOP_CAMERAS.barber_closeup_hero),
      },
      counterpart_reaction: {
        role: 'counterpart_reaction',
        preset: 'barber_closeup_npc',
        alternates: [
          'barber_barber_skakmat_low',
          'barber_two_shot_chair',
          'barber_catalog_reveal',
          'barber_pricelist_shock',
        ],
        description: 'Close-up reaksi deadpan Mas Tukang Cukur berlatar keramik subway terang & rak pomade.',
        safe_headroom_px: 350,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(BARBERSHOP_CAMERAS.barber_closeup_npc),
      },
      pressure_group: {
        role: 'pressure_group',
        preset: 'barber_waiting_pressure',
        alternates: ['barber_wide_establish', 'barber_pricelist_shock'],
        description: 'Tekanan sosial 2 pelanggan antrean duduk di bangku kulit di bawah papan Daftar Harga.',
        safe_headroom_px: 340,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(BARBERSHOP_CAMERAS.barber_waiting_pressure),
      },
      twist_reveal: {
        role: 'twist_reveal',
        preset: 'barber_punchline_reveal',
        alternates: [
          'barber_fourth_wall_snap',
          'barber_hair_tilt_reveal',
          'barber_pricelist_shock',
          'barber_catalog_reveal',
          'barber_two_shot_chair',
        ],
        description: '4th-wall deadpan stare Raka lurus ke lensa kamera di kursi cukur dengan push-in halus.',
        safe_headroom_px: 360,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(BARBERSHOP_CAMERAS.barber_punchline_reveal),
      },
    },
    prop_anchors: [
      {
        anchor_id: 'anchor_barber_trolley_left',
        zone_id: 'zone_barber_chair',
        tier: 'hero',
        surface_slot: 'barber_trolley_left',
        position: [-1.34, 0.78, -0.42],
        surface_height_y: 0.78,
        rotation_y: 0.16,
        bounding_box: [0.16, 0.18, 0.16],
        min_clearance_m: 0.1,
        supported_props: ['spray_bottle', 'barber_comb', 'barber_scissors', 'hair_clipper', 'smartphone_qris'],
        spatial_relation: 'Slot kiri baki atas troli alat cukur (y=0.780m).',
      },
      {
        anchor_id: 'anchor_barber_trolley_center',
        zone_id: 'zone_barber_chair',
        tier: 'hero',
        surface_slot: 'barber_trolley_center',
        position: [-1.24, 0.78, -0.58],
        surface_height_y: 0.78,
        rotation_y: 0.08,
        bounding_box: [0.18, 0.16, 0.18],
        min_clearance_m: 0.1,
        supported_props: ['hair_clipper', 'barber_scissors', 'hand_mirror', 'uang_tunai', 'dompet_kosong'],
        spatial_relation: 'Slot tengah baki atas troli alat cukur (y=0.780m).',
      },
      {
        anchor_id: 'anchor_barber_trolley_right',
        zone_id: 'zone_barber_chair',
        tier: 'hero',
        surface_slot: 'barber_trolley_right',
        position: [-1.14, 0.78, -0.74],
        surface_height_y: 0.78,
        rotation_y: -0.12,
        bounding_box: [0.16, 0.16, 0.16],
        min_clearance_m: 0.1,
        supported_props: ['barber_comb', 'spray_bottle', 'struk_kertas', 'smartphone_error'],
        spatial_relation: 'Slot kanan baki atas troli alat cukur (y=0.780m).',
      },
      {
        anchor_id: 'anchor_barber_console_center',
        zone_id: 'zone_barber_mirror',
        tier: 'hero',
        surface_slot: 'barber_console_center',
        position: [-0.18, 0.8, 2.98],
        surface_height_y: 0.8,
        rotation_y: Math.PI,
        bounding_box: [0.24, 0.16, 0.2],
        min_clearance_m: 0.12,
        supported_props: ['hand_mirror', 'hair_clipper', 'mesin_edc', 'smartphone_qris', 'uang_tunai'],
        spatial_relation: 'Slot tengah meja konsol di bawah cermin backlit depan (y=0.800m).',
      },
      {
        anchor_id: 'anchor_barber_pricelist',
        zone_id: 'zone_barber_waiting',
        tier: 'contextual',
        position: [3.08, 1.98, -0.82],
        surface_height_y: 1.4,
        rotation_y: -Math.PI / 2,
        bounding_box: [0.06, 1.16, 1.48],
        min_clearance_m: 0.2,
        supported_props: [],
        spatial_relation: 'Papan Daftar Harga & Add-On upsell di dinding timur di atas bangku antrean.',
      },
      {
        anchor_id: 'anchor_barber_catalog',
        zone_id: 'zone_barber_chair',
        tier: 'contextual',
        position: [-0.22, 1.72, -2.78],
        surface_height_y: 1.24,
        rotation_y: 0,
        bounding_box: [1.18, 0.98, 0.05],
        min_clearance_m: 0.2,
        supported_props: [],
        spatial_relation: 'Poster Katalog Gaya Rambut (01 Rapihin Dikit — 04 Cepak ABRI) di dinding belakang.',
      },
    ],
    mood_presets: {
      warm_barbershop: {
        mood_id: 'warm_barbershop',
        label: 'Terang Cerah Barbershop Lokal (Bright Feed Pop Default)',
        lighting_3point:
          'Sinar matahari jendela kaca depan + softbox LED plafon salon terang + rim langit sejuk + cahaya hangat cermin backlit',
        practical_lights: ['lampu_plafon_led_barber', 'lampu_cermin_backlit', 'barber_pole_glow'],
        transition_duration_sec: 0.4,
        vignette: 0.24,
      },
      tense_dilemma: {
        mood_id: 'tense_dilemma',
        label: 'Dilema Bunyi Clipper / Ditawari Add-On',
        lighting_3point: 'Key sedikit meredup + spotlight fokus kursi cukur + rim biru kontras',
        practical_lights: ['lampu_cermin_backlit'],
        transition_duration_sec: 0.4,
        vignette: 0.36,
      },
      panic_peak: {
        mood_id: 'panic_peak',
        label: 'Panik Salah Potong / Total Harga Membengkak',
        lighting_3point: 'Kontras dramatis + rim koral lembut tanpa flash kasar',
        practical_lights: ['lampu_cermin_backlit'],
        transition_duration_sec: 0.4,
        vignette: 0.42,
      },
      comedic_freeze: {
        mood_id: 'comedic_freeze',
        label: 'Deadpan Comedic Freeze Pasrah di Kursi Cukur',
        lighting_3point: 'Netral-terang kontras tajam untuk ekspresi deadpan 4th wall',
        practical_lights: ['lampu_plafon_led_barber'],
        transition_duration_sec: 0.4,
        vignette: 0.32,
      },
    },
    supported_cameras: Object.keys(BARBERSHOP_CAMERAS) as CameraPresetId[],
  },

  stage_warteg: {
    stage_id: 'stage_warteg',
    alias: 'warteg',
    label: 'Warteg Bahari V2 (Kosan PBR & Motivated Daylight Standard)',
    description:
      'Interior warteg V2 berstandar PBR 512px (lantai keramik teraso, keramik tosca berglasir, plester dinding dengan vertical AO, kayu jati/walnut, brushed stainless steel): etalase kaca 2 tingkat berisi 13 lauk sculpted, meja makan & bangku kayu panjang, Ibu Warteg + dandang nasi mengepul + konter teh, papan nama "WARTEG BAHARI" berlampu tanpa daftar harga, kipas dinding berkandang, pintu lipat & jendela krepyak bergorden pendek dengan sunbeam jalanan, serta latar Selatan-Timur lengkap (kulkas minuman menyala, rak kaleng kerupuk blek, sconce enamel hangat, wastafel, dan poster retro).',
    zones: Object.values(ZONES).filter((z) => z.scene === 'stage_warteg'),
    character_slots: [
      slotTransformToSpec(
        'slot_hero_sit',
        'zone_dining_bench',
        'sitting',
        WARTEG_SLOTS.slot_hero_sit!.position,
        WARTEG_SLOTS.slot_hero_sit!.rotationY,
        'Duduk di bangku panjang menghadap meja/etalase (-Z)',
        [0.68, 1.52, 0.62],
        0.65,
      ),
      slotTransformToSpec(
        'slot_neighbor_sit',
        'zone_dining_bench',
        'sitting',
        WARTEG_SLOTS.slot_neighbor_sit!.position,
        WARTEG_SLOTS.slot_neighbor_sit!.rotationY,
        'Duduk berdampingan di samping Raka menghadap meja (-Z)',
        [0.64, 1.5, 0.62],
        0.65,
      ),
      slotTransformToSpec(
        'slot_ibu_warteg',
        'zone_ibu_warteg',
        'standing',
        WARTEG_SLOTS.slot_ibu_warteg!.position,
        WARTEG_SLOTS.slot_ibu_warteg!.rotationY,
        'Berdiri di balik etalase menghadap pelanggan (+Z)',
        [0.62, 1.65, 0.45],
        0.45,
      ),
    ],
    camera_roles: {
      establishing_wide: {
        role: 'establishing_wide',
        preset: 'warteg_wide_establish',
        alternates: ['warteg_bench_two_shot'],
        description:
          'Wide establishing warteg: Raka & pelanggan sebelah duduk di bangku panjang, meja dengan Hero Props, etalase lauk 2 tingkat, Ibu Warteg, papan "WARTEG BAHARI", dan cahaya pintu jalanan.',
        safe_headroom_px: 480,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(WARTEG_CAMERAS.warteg_wide_establish),
      },
      hero_medium: {
        role: 'hero_medium',
        preset: 'warteg_hero_medium',
        alternates: [
          'warteg_wide_establish',
          'warteg_point_ots',
          'warteg_table_money_reveal',
          'warteg_hero_orbit_smug',
          'warteg_bench_two_shot',
        ],
        description:
          'Medium shot Raka duduk di bangku panjang bersama piring lauk, es teh manis, toples kerupuk, dan uang Rp15.000 di foreground meja.',
        safe_headroom_px: 360,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(WARTEG_CAMERAS.warteg_hero_medium),
      },
      hero_closeup_tension: {
        role: 'hero_closeup_tension',
        preset: 'warteg_hero_closeup',
        alternates: [
          'warteg_fourth_wall_stare',
          'warteg_hero_panic_dutch',
          'warteg_hero_defeat_high',
          'warteg_hook_pullout',
          'warteg_vertigo_panic',
          'warteg_fourth_wall_snap',
        ],
        description:
          'Close-up ekspresif Raka saat duduk (kompatibel micro_tremble & raka_inner tanpa lip-sync) dengan headroom UI atas >= 272px dan lower-third subtitle aman.',
        safe_headroom_px: 392,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(WARTEG_CAMERAS.warteg_hero_closeup),
      },
      counterpart_reaction: {
        role: 'counterpart_reaction',
        preset: 'warteg_ibu_reaction',
        alternates: [
          'warteg_cash_only_reveal',
          'warteg_ibu_reaction_tight',
          'warteg_ibu_skakmat_low',
          'warteg_ibu_serve_tilt',
        ],
        description:
          'Reaksi Ibu Warteg berdiri di balik etalase kaca dengan deretan lauk di lower foreground dan papan "WARTEG BAHARI" di latar.',
        safe_headroom_px: 384,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(WARTEG_CAMERAS.warteg_ibu_reaction),
      },
      pressure_group: {
        role: 'pressure_group',
        preset: 'warteg_neighbor_reaction',
        alternates: ['warteg_wide_establish', 'warteg_bench_two_shot', 'warteg_neighbor_plate_macro'],
        description:
          'neighbor_reaction: Shot pelanggan sebelah duduk di bangku panjang dengan piring nasi + lauk identik dan es teh manis di atas meja.',
        safe_headroom_px: 345,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(WARTEG_CAMERAS.warteg_neighbor_reaction),
      },
      twist_reveal: {
        role: 'twist_reveal',
        preset: 'warteg_fourth_wall_stare',
        alternates: ['warteg_hero_closeup', 'warteg_fourth_wall_snap', 'warteg_neighbor_plate_macro'],
        description:
          'fourth_wall_stare: Raka menoleh tepat ke lensa kamera saat duduk di bangku panjang dengan slow push-in dan area subtitle aman di meja.',
        safe_headroom_px: 388,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(WARTEG_CAMERAS.warteg_fourth_wall_stare),
      },
    },
    prop_anchors: WARTEG_ANCHORS.filter((a) => a.role !== 'actor').map((a) => ({
      anchor_id: a.id,
      zone_id: a.zoneId,
      tier: a.role === 'hero_prop' ? 'hero' : 'contextual',
      surface_slot: a.surfaceSlot,
      stage_state_key: a.id === 'anchor_warteg_cash_only' ? 'cashOnlySign' : undefined,
      position: a.position,
      surface_height_y: a.surfaceHeightY,
      rotation_y: a.rotationY,
      bounding_box: a.boundingBox,
      min_clearance_m: a.minClearanceM,
      supported_props:
        a.surfaceSlot === 'table_hero_plate' || a.surfaceSlot === 'table_neighbor_plate'
          ? ['piring_nasi_lauk', 'piring_nasi_kosong']
          : a.surfaceSlot === 'table_hero_drink' || a.surfaceSlot === 'table_neighbor_drink'
            ? ['es_teh_manis']
            : a.surfaceSlot === 'table_center_kerupuk'
              ? ['toples_kerupuk']
              : a.surfaceSlot === 'table_hero_cash'
                ? ['uang_15000', 'uang_tunai', 'dompet', 'dompet_kosong']
                : a.surfaceSlot === 'etalase_cash_only'
                  ? ['stiker_cash_only']
                  : [],
      spatial_relation: a.spatialRelation,
    })),
    mood_presets: {
      warm_warteg: {
        mood_id: 'warm_warteg',
        label: 'Hangat Cerah Warteg V2 Siang/Sore (Motivated Daylight + Practical Pools)',
        lighting_3point:
          'Sinar matahari jendela krepyak & pintu barat 2.32 + Hemisphere langit sejuk/pantulan kayu + Cool sky counter-fill + Soft facial fill + Procedural Warteg HDRI & Dual Softbox',
        practical_lights: [
          'lampu_gantung_enamel_warteg',
          'cahaya_etalase_lauk_ganda',
          'pantulan_pintu_jendela_siang',
          'kulkas_minuman_sconce_selatan',
        ],
        transition_duration_sec: 0.4,
        vignette: 0.22,
      },
      tense_dilemma: {
        mood_id: 'tense_dilemma',
        label: 'Dilema Tegang Cek Harga & Dompet',
        lighting_3point: 'Key sejuk 1.22 + Spotlight terfokus meja-Raka 7.5 + Rim biru 1.35',
        practical_lights: ['cahaya_etalase_lauk_redup'],
        transition_duration_sec: 0.4,
        vignette: 0.42,
      },
      panic_peak: {
        mood_id: 'panic_peak',
        label: 'Puncak Panik Totalan Warteg Tanpa Flash Kasar',
        lighting_3point: 'Key redup 1.08 + Rim koral lembut 1.55 + Fill wajah terkontrol',
        practical_lights: ['cahaya_etalase_lauk_redup'],
        transition_duration_sec: 0.4,
        vignette: 0.46,
      },
      comedic_freeze: {
        mood_id: 'comedic_freeze',
        label: 'Deadpan Comedic Freeze Warteg',
        lighting_3point: 'Key netral-dingin kontras sedang + Rim pemisah siluet',
        practical_lights: ['lampu_gantung_terkontrol'],
        transition_duration_sec: 0.4,
        vignette: 0.36,
      },
    },
    supported_cameras: Object.keys(WARTEG_CAMERAS) as CameraPresetId[],
  },

  stage_kafe: {
    stage_id: 'stage_kafe',
    alias: 'kafe',
    label: 'Kopi Senja Coffee Shop (Indoor)',
    description:
      'Interior kafe kekinian 360-derajat: meja bar kayu + marmer krem, etalase pastry kaca, mesin espresso stainless, rak sirup, papan menu "KOPI SENJA" dengan harga & add-on, lampu gantung Edison, jendela jalanan, dan area antrean.',
    zones: Object.values(ZONES).filter((z) => z.scene === 'stage_kafe'),
    character_slots: [
      slotTransformToSpec(
        'slot_kafe_hero',
        'zone_kafe_customer',
        'standing',
        KAFE_SLOTS.slot_kafe_hero!.position,
        KAFE_SLOTS.slot_kafe_hero!.rotationY,
        'Berdiri di depan bar menghadap Barista (-Z)',
        [0.68, 1.89, 0.45],
        0.45,
      ),
      slotTransformToSpec(
        'slot_kafe_barista',
        'zone_kafe_barista',
        'standing',
        KAFE_SLOTS.slot_kafe_barista!.position,
        KAFE_SLOTS.slot_kafe_barista!.rotationY,
        'Berdiri di balik bar menghadap pelanggan (+Z)',
        [0.62, 1.72, 0.42],
        0.4,
      ),
      slotTransformToSpec(
        'slot_kafe_antrean',
        'zone_kafe_queue',
        'standing',
        KAFE_SLOTS.slot_kafe_antrean!.position,
        KAFE_SLOTS.slot_kafe_antrean!.rotationY,
        'Berdiri di antrean 1 belakang Raka menghadap bar (-Z)',
        [0.64, 1.75, 0.45],
        0.75,
      ),
      slotTransformToSpec(
        'slot_kafe_antrean_2',
        'zone_kafe_queue',
        'standing',
        KAFE_SLOTS.slot_kafe_antrean_2!.position,
        KAFE_SLOTS.slot_kafe_antrean_2!.rotationY,
        'Berdiri di antrean 2 di belakang Antrean 1 menghadap bar (-Z)',
        [0.62, 1.72, 0.45],
        0.75,
      ),
      slotTransformToSpec(
        'slot_kafe_antrean_3',
        'zone_kafe_queue',
        'standing',
        KAFE_SLOTS.slot_kafe_antrean_3!.position,
        KAFE_SLOTS.slot_kafe_antrean_3!.rotationY,
        'Berdiri di antrean 3 di belakang Antrean 2 menghadap bar (-Z)',
        [0.6, 1.62, 0.45],
        0.75,
      ),
    ],
    camera_roles: {
      establishing_wide: {
        role: 'establishing_wide',
        preset: 'kafe_wide_establish',
        alternates: [],
        description:
          'Wide establishing kafe: Raka di depan bar, gelas kopi Regular vs Large di meja, Barista di depan mesin espresso & papan menu "KOPI SENJA", serta antrean.',
        safe_headroom_px: 340,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(KAFE_CAMERAS.kafe_wide_establish),
      },
      hero_medium: {
        role: 'hero_medium',
        preset: 'kafe_hero_medium',
        alternates: [
          'kafe_hero_orbit_smug',
          'kafe_ots_barista',
          'kafe_ots_barista_to_raka',
          'kafe_table_cup_reveal',
          'kafe_prop_insert_macro',
          'kafe_top_down_counter',
        ],
        description:
          'Medium shot Raka di depan meja bar dengan gelas kopi, uang tunai, dan papan promo terlihat jelas.',
        safe_headroom_px: 340,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(KAFE_CAMERAS.kafe_hero_medium),
      },
      hero_closeup_tension: {
        role: 'hero_closeup_tension',
        preset: 'kafe_hero_closeup',
        alternates: [
          'kafe_dutch_panic',
          'kafe_vertigo_panic',
          'kafe_hero_panic_dutch',
          'kafe_hero_defeat_high',
          'kafe_low_angle_menu_shock',
          'kafe_fourth_wall_stare',
        ],
        description:
          'Close-up ekspresif Raka di kafe (aman untuk micro_tremble & raka_inner) dengan headroom UI >= 272px.',
        safe_headroom_px: 360,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(KAFE_CAMERAS.kafe_hero_closeup),
      },
      counterpart_reaction: {
        role: 'counterpart_reaction',
        preset: 'kafe_barista_reaction',
        alternates: ['kafe_barista_skakmat_low', 'kafe_barista_tilt_serve', 'kafe_ots_barista', 'kafe_low_angle_menu_shock', 'kafe_low_angle_menu_addon'],
        description:
          'Reaksi Barista bercelemek di balik bar dengan mesin espresso, rak sirup, dan papan menu "KOPI SENJA" di latar.',
        safe_headroom_px: 350,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(KAFE_CAMERAS.kafe_barista_reaction),
      },
      pressure_group: {
        role: 'pressure_group',
        preset: 'kafe_queue_pressure',
        alternates: ['kafe_queue_compress', 'kafe_wide_establish'],
        description:
          'Shot tekanan sosial antrean di belakang Raka dengan latar sofa lounge & tanaman kafe.',
        safe_headroom_px: 330,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(KAFE_CAMERAS.kafe_queue_pressure),
      },
      twist_reveal: {
        role: 'twist_reveal',
        preset: 'kafe_fourth_wall_stare',
        alternates: ['kafe_fourth_wall_snap', 'kafe_hook_pullout', 'kafe_table_cup_reveal', 'kafe_hero_closeup'],
        description:
          '4th wall stare Raka menoleh ke lensa kamera di depan bar kafe dengan slow push-in.',
        safe_headroom_px: 360,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(KAFE_CAMERAS.kafe_fourth_wall_stare),
      },
    },
    prop_anchors: KAFE_ANCHORS.filter((a) => a.role !== 'actor').map((a) => ({
      anchor_id: a.id,
      zone_id: a.zoneId,
      tier: a.role === 'hero_prop' ? 'hero' : 'contextual',
      surface_slot: a.surfaceSlot,
      position: a.position,
      surface_height_y: a.surfaceHeightY,
      rotation_y: a.rotationY,
      bounding_box: a.boundingBox,
      min_clearance_m: a.minClearanceM,
      supported_props:
        a.surfaceSlot === 'kafe_counter_left'
          ? ['cup_kopi_regular', 'cup_kopi_less_ice', 'kopi', 'roti']
          : a.surfaceSlot === 'kafe_counter_center'
            ? ['cup_kopi_large', 'cup_kopi_regular', 'cup_kopi_less_ice', 'kopi', 'struk_kertas']
            : a.surfaceSlot === 'kafe_counter_right'
              ? ['mesin_edc', 'uang_tunai', 'dompet', 'dompet_kosong', 'smartphone_qris', 'struk_kertas']
              : a.surfaceSlot === 'kafe_counter_far_right'
                ? ['papan_promo_kafe', 'roti']
                : [],
      spatial_relation: a.spatialRelation,
    })),
    mood_presets: {
      warm_kafe: {
        mood_id: 'warm_kafe',
        label: 'Hangat Coffee Shop Kekinian (4000K)',
        lighting_3point: 'Key hangat 1.68 + Hemisphere 0.66 + Rim biru kontras 1.24 + Pendant Edison praktis',
        practical_lights: ['lampu_gantung_edison', 'pantulan_jendela_siang'],
        transition_duration_sec: 0.4,
        vignette: 0.22,
      },
      tense_dilemma: {
        mood_id: 'tense_dilemma',
        label: 'Dilema Tegang Cek Harga Bar Kafe',
        lighting_3point: 'Key sejuk 1.22 + Spotlight terfokus bar-Raka 7.5 + Rim biru 1.35',
        practical_lights: ['lampu_gantung_edison_redup'],
        transition_duration_sec: 0.4,
        vignette: 0.42,
      },
      panic_peak: {
        mood_id: 'panic_peak',
        label: 'Puncak Panik Totalan Kafe Tanpa Flash Kasar',
        lighting_3point: 'Key redup 1.08 + Rim koral lembut 1.55 + Fill wajah terkontrol',
        practical_lights: ['lampu_gantung_edison_redup'],
        transition_duration_sec: 0.4,
        vignette: 0.46,
      },
      comedic_freeze: {
        mood_id: 'comedic_freeze',
        label: 'Deadpan Comedic Freeze Kafe',
        lighting_3point: 'Key netral-dingin kontras sedang + Rim pemisah siluet',
        practical_lights: ['lampu_gantung_edison_terkontrol'],
        transition_duration_sec: 0.4,
        vignette: 0.36,
      },
    },
    supported_cameras: Object.keys(KAFE_CAMERAS) as CameraPresetId[],
  },
  stage_kosan: {
    stage_id: 'stage_kosan',
    alias: 'kosan',
    label: 'Kamar Kosan Anak Rantau — Golden Hour (Indoor 360°)',
    description:
      'Kamar kosan anak rantau standar next-gen PBR: jendela gang berongga dengan sinar Golden Hour & sunbeam/debu, meja kerja PC + pegboard + lampu arsitek, kasur dipan kayu + guling + fairy lights, lemari pakaian, dispenser galon 19L, rak magic com & dus mie instan, kipas angin berputar, jemuran, serta pintu kamar 07 beranimasi.',
    zones: Object.values(ZONES).filter((z) => z.scene === 'stage_kosan'),
    character_slots: [
      slotTransformToSpec(
        'slot_kosan_desk',
        'zone_kosan_desk',
        'sitting',
        KOSAN_SLOTS.slot_kosan_desk!.position,
        KOSAN_SLOTS.slot_kosan_desk!.rotationY,
        'Duduk di kursi belajar menghadap meja PC & ruangan (+Z)',
        [0.68, 1.54, 0.62],
        0.55,
      ),
      slotTransformToSpec(
        'slot_kosan_door',
        'zone_kosan_door',
        'standing',
        KOSAN_SLOTS.slot_kosan_door!.position,
        KOSAN_SLOTS.slot_kosan_door!.rotationY,
        'Berdiri di ambang pintu kamar 07 menghadap ke dalam (-X/-Z)',
        [0.64, 1.72, 0.46],
        0.55,
      ),
      slotTransformToSpec(
        'slot_kosan_bed',
        'zone_kosan_bed',
        'sitting',
        KOSAN_SLOTS.slot_kosan_bed!.position,
        KOSAN_SLOTS.slot_kosan_bed!.rotationY,
        'Duduk di tepi kasur menghadap ke tengah kamar (+X)',
        [0.64, 1.52, 0.62],
        0.65,
      ),
      slotTransformToSpec(
        'slot_kosan_center',
        'zone_kosan_center',
        'standing',
        KOSAN_SLOTS.slot_kosan_center!.position,
        KOSAN_SLOTS.slot_kosan_center!.rotationY,
        'Berdiri di karpet anyaman tengah kamar menghadap kasur/meja (-X/-Z)',
        [0.66, 1.84, 0.48],
        0.65,
      ),
    ],
    camera_roles: {
      establishing_wide: {
        role: 'establishing_wide',
        preset: 'kosan_wide_establish',
        alternates: ['kosan_two_shot_desk_friend', 'kosan_two_shot_door', 'kosan_window_golden'],
        description:
          'Wide establishing kamar kosan Golden Hour: meja PC, Raka, kasur dipan + guling + jendela senja bersinar, karpet terakota, kipas angin, dan pojok galon.',
        safe_headroom_px: 340,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(KOSAN_CAMERAS.kosan_wide_establish),
      },
      hero_medium: {
        role: 'hero_medium',
        preset: 'kosan_hero_medium',
        alternates: [
          'kosan_two_shot_desk_friend',
          'kosan_ots_door_to_hero',
          'kosan_hero_orbit_smug',
          'kosan_vertical_tilt_reveal',
          'kosan_desk_macro',
          'kosan_window_golden',
          'kosan_ots_desk_screen',
          'kosan_monitor_screen_clean',
          'kosan_desk_cup_speaker',
          'kosan_pov_desk_glance',
          'kosan_evidence_pc_glow',
          'kosan_evidence_desk_lamp',
          'kosan_evidence_fan_spin',
          'kosan_evidence_power_strip',
        ],
        description:
          'Medium shot 3/4 Raka duduk di meja belajar/PC dengan tepi meja & lampu arsitek di FG serta kasur/jendela senja di BG.',
        safe_headroom_px: 350,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(KOSAN_CAMERAS.kosan_hero_medium),
      },
      hero_closeup_tension: {
        role: 'hero_closeup_tension',
        preset: 'kosan_hero_closeup',
        alternates: ['kosan_hook_pullout', 'kosan_hook_pullout_safe', 'kosan_dutch_panic', 'kosan_vertigo_panic'],
        description:
          'Close-up ekspresif Raka di meja kerja dengan kontras cahaya sore hangat vs pantulan dingin monitor dan headroom UI >= 340px.',
        safe_headroom_px: 360,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(KOSAN_CAMERAS.kosan_hero_closeup),
      },
      counterpart_reaction: {
        role: 'counterpart_reaction',
        preset: 'kosan_door_counterpart',
        alternates: [
          'kosan_door_counterpart_tight',
          'kosan_door_counterpart_gesture',
          'kosan_low_angle_door',
          'kosan_low_angle_door_balanced',
          'kosan_ots_hero_to_door',
          'kosan_two_shot_door',
          'kosan_wall_door_silence',
        ],
        description:
          'Reaksi Ibu Kos (Bu Rohmah) / teman kos berdiri di ambang pintu kamar 07 dengan tata tertib pintu, dispenser galon, dan lorong kos di latar.',
        safe_headroom_px: 350,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(KOSAN_CAMERAS.kosan_door_counterpart),
      },
      pressure_group: {
        role: 'pressure_group',
        preset: 'kosan_bed_pressure',
        alternates: [
          'kosan_two_shot_desk_friend',
          'kosan_two_shot_door',
          'kosan_window_golden',
          'kosan_wide_establish',
        ],
        description:
          'Medium-wide menyorot teman kos di tepi kasur & tengah karpet dengan jendela Golden Hour dan fairy lights menyala di belakang.',
        safe_headroom_px: 340,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(KOSAN_CAMERAS.kosan_bed_pressure),
      },
      twist_reveal: {
        role: 'twist_reveal',
        preset: 'kosan_fourth_wall_stare',
        alternates: [
          'kosan_fourth_wall_snap',
          'kosan_hook_pullout',
          'kosan_hook_pullout_safe',
          'kosan_vertical_tilt_reveal',
          'kosan_desk_macro',
          'kosan_hero_closeup',
        ],
        description:
          '4th wall deadpan stare Raka menoleh lurus ke kamera di atas monitor dengan slow push-in.',
        safe_headroom_px: 360,
        occluder_free: true,
        uses_camera_shake: cameraHasShake(KOSAN_CAMERAS.kosan_fourth_wall_stare),
      },
    },
    prop_anchors: KOSAN_ANCHORS.filter((a) => a.role !== 'actor').map((a) => ({
      anchor_id: a.id,
      zone_id: a.zoneId,
      tier: a.role === 'hero_prop' ? 'hero' : 'contextual',
      surface_slot: a.surfaceSlot,
      position: a.position,
      surface_height_y: a.surfaceHeightY,
      rotation_y: a.rotationY,
      bounding_box: a.boundingBox,
      min_clearance_m: a.minClearanceM,
      supported_props:
        a.surfaceSlot === 'kosan_desk_left'
          ? ['mug_kopi_kos', 'kopi', 'es_teh_manis', 'minuman_kaleng']
          : a.surfaceSlot === 'kosan_desk_center'
            ? ['smartphone_loading', 'smartphone_error', 'smartphone_qris', 'dompet', 'dompet_kosong', 'laptop_terbuka']
            : a.surfaceSlot === 'kosan_desk_right'
              ? ['cup_mie_instan', 'roti', 'cokelat', 'mug_kopi_kos']
              : a.surfaceSlot === 'kosan_desk_far_right'
                ? ['kertas_tagihan_kos', 'uang_tunai', 'dompet_kosong', 'struk_kertas']
                : a.surfaceSlot === 'kosan_nightstand'
                  ? ['smartphone_loading', 'smartphone_error', 'dompet', 'mug_kopi_kos']
                  : [],
      spatial_relation: a.spatialRelation,
    })),
    mood_presets: {
      golden_hour_kosan: {
        mood_id: 'golden_hour_kosan',
        label: 'Golden Hour Sore (Jendela Gang Hangat + Rim Dingin)',
        lighting_3point:
          'Sinar matahari jendela miring #FFAC54 (2.85) + bayangan blinds/teralis + langit biru dingin counter-fill + lampu meja arsitek & HDRI Golden Hour',
        practical_lights: [
          'sinar_jendela_golden_hour',
          'lampu_meja_arsitek',
          'pantulan_monitor_pc',
          'lampu_jamur_nakas',
          'fairy_lights_kasur',
        ],
        transition_duration_sec: 0.4,
        vignette: 0.28,
      },
      night_kosan: {
        mood_id: 'night_kosan',
        label: 'Malam Begadang Cozy (Lampu Meja + Monitor + Fairy Lights)',
        lighting_3point:
          'Bulan biru dingin dari jendela (0.68) + kolam lampu arsitek hangat (3.2) + glow monitor cyan + fairy lights & lampu nakas',
        practical_lights: ['lampu_meja_arsitek', 'pantulan_monitor_pc', 'lampu_jamur_nakas', 'fairy_lights_kasur'],
        transition_duration_sec: 0.4,
        vignette: 0.36,
      },
      tense_dilemma: {
        mood_id: 'tense_dilemma',
        label: 'Dilema Tanggal Tua / Tagihan Kos',
        lighting_3point: 'Key sore meredup + spotlight terfokus meja Raka + rim dingin kontras',
        practical_lights: ['lampu_meja_arsitek', 'pantulan_monitor_pc'],
        transition_duration_sec: 0.4,
        vignette: 0.42,
      },
      panic_peak: {
        mood_id: 'panic_peak',
        label: 'Panik Ibu Kos Ngetok Pintu / Saldo Menipis',
        lighting_3point: 'Kontras dramatis + rim koral lembut tanpa flash kasar',
        practical_lights: ['lampu_meja_arsitek', 'pantulan_monitor_pc'],
        transition_duration_sec: 0.4,
        vignette: 0.46,
      },
      comedic_freeze: {
        mood_id: 'comedic_freeze',
        label: 'Deadpan Comedic Freeze Anak Kos',
        lighting_3point: 'Netral-dingin deadpan kontras sedang untuk ekspresi tajam',
        practical_lights: ['lampu_meja_arsitek'],
        transition_duration_sec: 0.4,
        vignette: 0.36,
      },
    },
    supported_cameras: Object.keys(KOSAN_CAMERAS) as CameraPresetId[],
  },
};

export function getStageManifest(scene: SceneId): StageManifest {
  return STAGE_MANIFESTS[scene];
}

export function resolveCameraRoleToPreset(
  scene: SceneId,
  role: CameraRoleId,
): CameraPresetId {
  return STAGE_MANIFESTS[scene].camera_roles[role].preset;
}

export function getSlotDefaultPosture(
  scene: SceneId,
  slot: ActorSlotId,
): BasePostureId {
  const manifest = STAGE_MANIFESTS[scene];
  const found = manifest.character_slots.find((s) => s.slot_id === slot);
  return found?.default_posture ?? 'standing';
}
