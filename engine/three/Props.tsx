import React, { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { interpolate, spring } from 'remotion';
import { THEME } from '../theme';
import type { PropId, SurfacePropAnim } from '../schema/timeline.schema';
import { useRoundedBox } from './geometry';

// Vertical half-height offset when resting flat/upright on a table/counter surface (y=0 -> bottom of prop)
const SURFACE_REST_Y: Record<PropId, number> = {
  none: 0,
  smartphone_loading: 0.012,
  smartphone_error: 0.012,
  smartphone_qris: 0.012,
  smartphone_5g_green: 0.012,
  smartphone_receipt: 0.012,
  dompet: 0.018,
  dompet_kosong: 0.018,
  uang_tunai: 0.012,
  uang_2000: 0.008,
  toples_donasi: 0.088,
  kartu_member: 0.006,
  kunci_motor: 0.015,
  kunci_dan_kantong: 0.015,
  peluit_parkir: 0.015,
  struk_kertas: 0.008,
  kopi: 0.084,
  minuman_kaleng: 0.072,
  roti: 0.048,
  cokelat: 0.02,
  scanner_gun: 0.055,
  keranjang_belanja: 0.09,
  kantong_belanja: 0.15,
  kantong_belanja_kecil: 0.11,
  hair_clipper: 0.025,
  barber_scissors: 0.01,
  barber_comb: 0.008,
  spray_bottle: 0.08,
  hand_mirror: 0.015,
  piring_nasi_lauk: 0.011,
  piring_nasi_kosong: 0.011,
  sendok_makan: 0.008,
  es_teh_manis: 0.075,
  toples_kerupuk: 0.108,
  uang_15000: 0.006,
  stiker_cash_only: 0.065,
  cup_kopi_regular: 0.065,
  cup_kopi_less_ice: 0.065,
  cup_kopi_large: 0.092,
  papan_promo_kafe: 0.072,
  mesin_edc: 0.022,
  cup_mie_instan: 0.058,
  mug_kopi_kos: 0.052,
  kertas_tagihan_kos: 0.004,
  laptop_terbuka: 0.009,
};

let cachedQrisStandTex: THREE.CanvasTexture | null = null;
function getQrisStandTexture(): THREE.CanvasTexture | undefined {
  if (typeof document === 'undefined') return undefined;
  if (cachedQrisStandTex) return cachedQrisStandTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FAF8F3';
    ctx.fillRect(0, 0, 256, 256);
    // Top QRIS Header
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, 0, 256, 48);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(0, 44, 256, 6);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('QRIS', 128, 34);

    // Crisp Stylized QR Matrix
    const ox = 56;
    const oy = 66;
    const cell = 12;
    ctx.fillStyle = '#141923';
    // 3 corner finder squares
    const drawFinder = (gx: number, gy: number) => {
      ctx.fillRect(ox + gx * cell, oy + gy * cell, cell * 3, cell * 3);
      ctx.fillStyle = '#FAF8F3';
      ctx.fillRect(ox + gx * cell + 6, oy + gy * cell + 6, cell * 3 - 12, cell * 3 - 12);
      ctx.fillStyle = '#141923';
      ctx.fillRect(ox + gx * cell + 11, oy + gy * cell + 11, cell * 3 - 22, cell * 3 - 22);
    };
    drawFinder(0, 0);
    drawFinder(9, 0);
    drawFinder(0, 9);
    // Deterministic inner data dots
    for (let r = 0; r < 12; r++) {
      for (let col = 0; col < 12; col++) {
        const inFinder =
          (r < 4 && col < 4) || (r < 4 && col > 7) || (r > 7 && col < 4);
        if (inFinder) continue;
        if ((r * 7 + col * 13 + r * col) % 3 === 0) {
          ctx.fillRect(ox + col * cell + 1, oy + r * cell + 1, cell - 2, cell - 2);
        }
      }
    }
    // Footer label
    ctx.fillStyle = '#2E5344';
    ctx.font = '800 18px sans-serif';
    ctx.fillText('KOPI SENJA • SCAN', 128, 236);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedQrisStandTex = tex;
  return tex;
}

let cachedEdcScreenTex: THREE.CanvasTexture | null = null;
function getEdcScreenTexture(): THREE.CanvasTexture | undefined {
  if (typeof document === 'undefined') return undefined;
  if (cachedEdcScreenTex) return cachedEdcScreenTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0B2E26';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#34D399';
    ctx.font = '800 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TAP / INSERT', 128, 48);
    ctx.fillStyle = '#ECFDF5';
    ctx.font = '900 40px sans-serif';
    ctx.fillText('Rp 18.000', 128, 108);
    ctx.fillStyle = '#6EE7B7';
    ctx.font = '700 16px sans-serif';
    ctx.fillText('KOPI SENJA POS', 128, 142);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  cachedEdcScreenTex = tex;
  return tex;
}

let cachedBill10kTex: THREE.CanvasTexture | null = null;
let cachedBill5kTex: THREE.CanvasTexture | null = null;
function getBanknoteTexture(denom: '10000' | '5000'): THREE.CanvasTexture | undefined {
  if (typeof document === 'undefined') return undefined;
  if (denom === '10000' && cachedBill10kTex) return cachedBill10kTex;
  if (denom === '5000' && cachedBill5kTex) return cachedBill5kTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const is10k = denom === '10000';
    ctx.fillStyle = is10k ? '#7B4FA3' : '#C7823B';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = is10k ? '#F3E8FF' : '#FEF3C7';
    ctx.fillRect(8, 8, 240, 112);
    ctx.fillStyle = is10k ? '#8E5FB8' : '#D99348';
    ctx.fillRect(14, 14, 228, 100);
    // Crisp high-contrast denomination badge
    ctx.fillStyle = is10k ? '#F5ECFF' : '#FFFBEB';
    ctx.fillRect(18, 22, 142, 84);
    ctx.fillStyle = is10k ? '#4C1D95' : '#78350F';
    ctx.font = '900 40px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(is10k ? '10.000' : '5.000', 89, 66);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 22px sans-serif';
    ctx.fillText('Rp', 200, 46);
    ctx.font = '800 18px sans-serif';
    ctx.fillText('BI', 200, 86);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (denom === '10000') cachedBill10kTex = tex;
  else cachedBill5kTex = tex;
  return tex;
}

interface PropMeshProps {
  prop: PropId;
  frame: number;
  fps: number;
  layFlatOnSurface?: boolean;
}

export const PropMesh: React.FC<PropMeshProps> = ({
  prop,
  frame,
  fps,
  layFlatOnSurface = false,
}) => {
  const phoneBody = useRoundedBox(0.115, 0.22, 0.018, 3, 0.016);
  const walletBody = useRoundedBox(0.15, 0.1, 0.032, 3, 0.012);
  const walletFlapGeom = useRoundedBox(0.11, 0.108, 0.012, 3, 0.005);
  const basketBody = useRoundedBox(0.28, 0.18, 0.2, 3, 0.02);
  const breadGeom = useRoundedBox(0.17, 0.095, 0.125, 4, 0.03);
  const chocoGeom = useRoundedBox(0.14, 0.038, 0.08, 3, 0.012);
  const scannerHeadGeom = useRoundedBox(0.065, 0.055, 0.13, 3, 0.015);
  const bagBodyGeom = useRoundedBox(0.25, 0.3, 0.17, 4, 0.035);
  const smallBagBodyGeom = useRoundedBox(0.16, 0.2, 0.11, 4, 0.025);
  const cardGeom = useRoundedBox(0.11, 0.07, 0.008, 3, 0.006);
  const keyFobGeom = useRoundedBox(0.05, 0.075, 0.022, 3, 0.008);
  const edcBodyGeom = useRoundedBox(0.095, 0.036, 0.148, 3, 0.01);
  const qrisBaseGeom = useRoundedBox(0.135, 0.022, 0.054, 3, 0.006);

  if (prop === 'none') return null;
  const t = frame / fps;

  if (
    prop === 'smartphone_loading' ||
    prop === 'smartphone_error' ||
    prop === 'smartphone_qris' ||
    prop === 'smartphone_5g_green' ||
    prop === 'smartphone_receipt'
  ) {
    const isError = prop === 'smartphone_error';
    const isQris = prop === 'smartphone_qris';
    const isGreen5g = prop === 'smartphone_5g_green';
    const isReceipt = prop === 'smartphone_receipt';

    const screenColor = isError
      ? '#2A1215'
      : isGreen5g
        ? '#0D2B22'
        : isReceipt
          ? '#EAF4FF'
          : isQris
            ? '#F5F4F0'
            : '#151B26';

    const emissiveColor = isError
      ? '#FF463B'
      : isGreen5g
        ? '#2EE69A'
        : isReceipt
          ? '#96CEFF'
          : isQris
            ? '#FFFFFF'
            : '#4E8DF5';

    return (
      <group rotation={layFlatOnSurface ? [-Math.PI / 2, 0, 0] : [0, 0, 0]}>
        <mesh geometry={phoneBody} castShadow>
          <meshStandardMaterial color="#1D2129" roughness={0.35} metalness={0.25} />
        </mesh>
        <mesh position={[0, 0, 0.0105]}>
          <planeGeometry args={[0.096, 0.192]} />
          <meshStandardMaterial
            color={screenColor}
            emissive={emissiveColor}
            emissiveIntensity={
              isReceipt ? 0.92 : isGreen5g ? 0.62 : isError ? 0.45 : isQris ? 0.42 : 0.32
            }
            roughness={0.18}
          />
        </mesh>

        {isReceipt && (
          <group position={[0, 0, 0.012]}>
            <mesh position={[0, 0.068, 0]}>
              <planeGeometry args={[0.082, 0.024]} />
              <meshBasicMaterial color="#10B981" toneMapped={false} />
            </mesh>
            <mesh position={[0, 0.036, 0]}>
              <planeGeometry args={[0.068, 0.018]} />
              <meshBasicMaterial color="#0F172A" toneMapped={false} />
            </mesh>
            {[-0.002, -0.022, -0.042, -0.062].map((ry, idx) => (
              <mesh key={idx} position={[0, ry, 0]}>
                <planeGeometry args={[0.076, 0.008]} />
                <meshBasicMaterial
                  color={idx > 0 ? '#FF5447' : '#64748B'}
                  toneMapped={false}
                />
              </mesh>
            ))}
          </group>
        )}

        {isGreen5g && (
          <group position={[0, 0.01, 0.0125]}>
            {[0, 1, 2, 3].map((idx) => {
              const bh = 0.018 + idx * 0.014;
              return (
                <mesh
                  key={idx}
                  position={[-0.027 + idx * 0.018, -0.025 + bh / 2, 0]}
                >
                  <planeGeometry args={[0.011, bh]} />
                  <meshBasicMaterial color="#3BF5A7" toneMapped={false} />
                </mesh>
              );
            })}
            <mesh position={[0, 0.056, 0]}>
              <planeGeometry args={[0.064, 0.016]} />
              <meshBasicMaterial color="#3BF5A7" toneMapped={false} />
            </mesh>
          </group>
        )}

        {prop === 'smartphone_loading' && (
          <group position={[0, 0.01, 0.0125]} rotation={[0, 0, -t * 5.2]}>
            <mesh>
              <ringGeometry args={[0.018, 0.026, 20, 1, 0, Math.PI * 1.45]} />
              <meshBasicMaterial color={THEME.colors.heroAccent} toneMapped={false} />
            </mesh>
          </group>
        )}

        {isError && (
          <group position={[0, 0.01, 0.0125]}>
            <mesh rotation={[0, 0, Math.PI / 4]}>
              <planeGeometry args={[0.048, 0.01]} />
              <meshBasicMaterial color="#FF5447" toneMapped={false} />
            </mesh>
            <mesh rotation={[0, 0, -Math.PI / 4]}>
              <planeGeometry args={[0.048, 0.01]} />
              <meshBasicMaterial color="#FF5447" toneMapped={false} />
            </mesh>
          </group>
        )}

        {isQris && (
          <group position={[0, 0.01, 0.0125]}>
            {[
              [-0.022, 0.022],
              [0.022, 0.022],
              [-0.022, -0.022],
              [0, 0],
              [0.022, -0.022],
            ].map(([qx, qy], idx) => (
              <mesh key={idx} position={[qx, qy, 0]}>
                <planeGeometry args={[0.018, 0.018]} />
                <meshBasicMaterial color="#18191E" />
              </mesh>
            ))}
          </group>
        )}
      </group>
    );
  }

  if (prop === 'dompet') {
    return (
      <group rotation={layFlatOnSurface ? [-Math.PI / 2, 0, 0] : [0, 0, 0]}>
        <mesh geometry={walletBody} castShadow>
          <meshStandardMaterial color="#4A352A" roughness={0.78} />
        </mesh>
        <mesh position={[0.01, 0.052, 0]}>
          <boxGeometry args={[0.11, 0.024, 0.008]} />
          <meshStandardMaterial color="#67A87D" roughness={0.8} />
        </mesh>
      </group>
    );
  }

  if (prop === 'dompet_kosong') {
    // Open bifold wallet splayed wide with empty dark cash/card interior (zero cash!)
    return (
      <group rotation={layFlatOnSurface ? [-Math.PI / 2, 0, 0] : [0.22, -0.18, 0]}>
        {/* Left & Right open wallet halves */}
        <group position={[-0.044, 0, 0.018]} rotation={[0, 0.56, 0]}>
          <mesh geometry={walletFlapGeom} castShadow>
            <meshStandardMaterial color="#4A352A" roughness={0.78} />
          </mesh>
          {/* Empty inner lining */}
          <mesh position={[0, 0, 0.0065]}>
            <planeGeometry args={[0.092, 0.088]} />
            <meshStandardMaterial color="#231915" roughness={0.9} />
          </mesh>
          {/* Empty card slot divider lines */}
          {[-0.018, 0.008].map((sy, idx) => (
            <mesh key={idx} position={[0, sy, 0.0075]}>
              <planeGeometry args={[0.078, 0.014]} />
              <meshStandardMaterial color="#5E4538" roughness={0.8} />
            </mesh>
          ))}
        </group>
        <group position={[0.044, 0, 0.018]} rotation={[0, -0.56, 0]}>
          <mesh geometry={walletFlapGeom} castShadow>
            <meshStandardMaterial color="#4A352A" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0, 0.0065]}>
            <planeGeometry args={[0.092, 0.088]} />
            <meshStandardMaterial color="#231915" roughness={0.9} />
          </mesh>
          {/* Empty transparent ID window slot */}
          <mesh position={[0, 0, 0.0075]}>
            <planeGeometry args={[0.074, 0.064]} />
            <meshStandardMaterial color="#3A2D27" roughness={0.55} />
          </mesh>
        </group>
        {/* Center fold spine + dark empty bill cavity gap */}
        <mesh position={[0, 0, -0.008]} castShadow>
          <boxGeometry args={[0.028, 0.106, 0.018]} />
          <meshStandardMaterial color="#3B2920" roughness={0.82} />
        </mesh>
      </group>
    );
  }

  if (prop === 'uang_tunai') {
    // Crisp Indonesian banknote stack (blue Rp50rb / red Rp100rb vibe)
    return (
      <group rotation={layFlatOnSurface ? [0, 0.15, 0] : [0.4, 0.1, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.16, 0.018, 0.076]} />
          <meshStandardMaterial color="#4B88B8" roughness={0.72} />
        </mesh>
        <mesh position={[0.008, 0.006, 0.006]} rotation={[0, 0.08, 0]} castShadow>
          <boxGeometry args={[0.16, 0.008, 0.076]} />
          <meshStandardMaterial color="#D66862" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.011, 0]}>
          <boxGeometry args={[0.028, 0.01, 0.078]} />
          <meshStandardMaterial color="#F7F4EC" roughness={0.6} />
        </mesh>
      </group>
    );
  }

  if (prop === 'uang_2000') {
    // Hero Prop: Single Rp2.000 banknote (taupe-grey Indonesian Rp2k) + 2 silver/gold coins
    return (
      <group rotation={layFlatOnSurface ? [0, 0.18, 0] : [0.42, 0.12, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.15, 0.006, 0.072]} />
          <meshStandardMaterial color="#8E867B" roughness={0.74} />
        </mesh>
        <mesh position={[0, 0.0036, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.132, 0.056]} />
          <meshStandardMaterial color="#A89F91" roughness={0.72} />
        </mesh>
        <mesh position={[-0.036, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.036, 0.044]} />
          <meshStandardMaterial color="#59524A" roughness={0.68} />
        </mesh>
        {/* Two Rp500/Rp1000 coins beside the note */}
        <mesh position={[0.058, 0.006, 0.02]} castShadow>
          <cylinderGeometry args={[0.016, 0.016, 0.006, 14]} />
          <meshStandardMaterial color="#E2C044" metalness={0.65} roughness={0.28} />
        </mesh>
        <mesh position={[0.038, 0.006, 0.034]} castShadow>
          <cylinderGeometry args={[0.014, 0.014, 0.006, 14]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.75} roughness={0.25} />
        </mesh>
      </group>
    );
  }

  if (prop === 'toples_donasi') {
    // Hero Prop: Transparent acrylic donation box/jar with coin slot, bills inside & DONASI badge
    return (
      <group>
        {/* Dark base trim */}
        <mesh position={[0, -0.076, 0]} castShadow>
          <boxGeometry args={[0.165, 0.02, 0.145]} />
          <meshStandardMaterial color="#1E293B" roughness={0.55} />
        </mesh>
        {/* Money inside the transparent jar */}
        <mesh position={[-0.02, -0.046, 0.01]} rotation={[0.12, 0.35, 0.08]}>
          <boxGeometry args={[0.095, 0.014, 0.056]} />
          <meshStandardMaterial color="#8E867B" roughness={0.75} />
        </mesh>
        <mesh position={[0.018, -0.03, -0.01]} rotation={[-0.15, -0.4, -0.1]}>
          <boxGeometry args={[0.09, 0.012, 0.052]} />
          <meshStandardMaterial color="#4B88B8" roughness={0.72} />
        </mesh>
        <mesh position={[0.028, -0.058, 0.032]}>
          <cylinderGeometry args={[0.015, 0.015, 0.006, 12]} />
          <meshStandardMaterial color="#E2C044" metalness={0.65} roughness={0.3} />
        </mesh>
        {/* Clear acrylic box body */}
        <mesh castShadow>
          <boxGeometry args={[0.156, 0.156, 0.136]} />
          <meshStandardMaterial
            color="#E0F2FE"
            transparent
            opacity={0.36}
            roughness={0.08}
            metalness={0.14}
            depthWrite={false}
          />
        </mesh>
        {/* Top lid + slot */}
        <mesh position={[0, 0.082, 0]} castShadow>
          <boxGeometry args={[0.166, 0.018, 0.146]} />
          <meshStandardMaterial color="#1976D2" roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.092, 0]}>
          <boxGeometry args={[0.075, 0.004, 0.012]} />
          <meshStandardMaterial color="#0F172A" roughness={0.8} />
        </mesh>
        {/* Front DONASI sticker */}
        <mesh position={[0, 0.015, 0.07]}>
          <planeGeometry args={[0.125, 0.052]} />
          <meshBasicMaterial color="#FBC02D" />
        </mesh>
        <mesh position={[0, 0.024, 0.071]}>
          <planeGeometry args={[0.108, 0.014]} />
          <meshBasicMaterial color="#D32F2F" />
        </mesh>
        <mesh position={[0, 0.002, 0.071]}>
          <planeGeometry args={[0.09, 0.01]} />
          <meshBasicMaterial color="#141923" />
        </mesh>
      </group>
    );
  }

  if (prop === 'peluit_parkir') {
    return (
      <group>
        <mesh castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.042, 12]} />
          <meshStandardMaterial color="#FF5A1F" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.01, 0.022]} castShadow>
          <boxGeometry args={[0.018, 0.016, 0.034]} />
          <meshStandardMaterial color="#FF5A1F" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.028, -0.01]}>
          <torusGeometry args={[0.012, 0.003, 8, 14]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.75} roughness={0.25} />
        </mesh>
      </group>
    );
  }

  if (prop === 'kartu_member') {
    return (
      <group rotation={layFlatOnSurface ? [-Math.PI / 2, 0, 0.2] : [0, 0, 0]}>
        <mesh geometry={cardGeom} castShadow>
          <meshStandardMaterial color="#2563EB" roughness={0.35} metalness={0.15} />
        </mesh>
        <mesh position={[-0.028, 0.005, 0.005]}>
          <planeGeometry args={[0.022, 0.018]} />
          <meshStandardMaterial color="#E7B448" metalness={0.6} roughness={0.3} />
        </mesh>
      </group>
    );
  }

  if (prop === 'kunci_motor') {
    return (
      <group rotation={layFlatOnSurface ? [-Math.PI / 2, 0, 0.3] : [0, 0, 0]}>
        <mesh geometry={keyFobGeom} castShadow>
          <meshStandardMaterial color="#1E242E" roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.055, 0]}>
          <boxGeometry args={[0.014, 0.05, 0.005]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.048, 0]}>
          <torusGeometry args={[0.016, 0.004, 8, 16]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.7} roughness={0.3} />
        </mesh>
      </group>
    );
  }

  if (prop === 'kunci_dan_kantong') {
    // Motor key held in hand + compact small minimarket shopping bag looped cleanly on wrist/forearm
    return (
      <group>
        {/* Key in palm */}
        <group>
          <mesh geometry={keyFobGeom} castShadow>
            <meshStandardMaterial color="#1E242E" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.055, 0]}>
            <boxGeometry args={[0.014, 0.05, 0.005]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.7} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.048, 0]}>
            <torusGeometry args={[0.016, 0.004, 8, 16]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
        {/* Small shopping bag hanging gently from wrist loop below the key */}
        <group position={[0.02, -0.22, -0.02]} rotation={[0.04, 0.1, Math.sin(t * 2.8) * 0.03]}>
          <mesh position={[-0.036, 0.145, 0]}>
            <boxGeometry args={[0.015, 0.12, 0.055]} />
            <meshStandardMaterial color="#F2EFE9" roughness={0.65} />
          </mesh>
          <mesh position={[0.036, 0.145, 0]}>
            <boxGeometry args={[0.015, 0.12, 0.055]} />
            <meshStandardMaterial color="#F2EFE9" roughness={0.65} />
          </mesh>
          <mesh geometry={smallBagBodyGeom} castShadow receiveShadow>
            <meshStandardMaterial color="#F5F3EE" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.012, 0.056]}>
            <planeGeometry args={[0.12, 0.02]} />
            <meshBasicMaterial color={THEME.colors.minimarketStripeA} />
          </mesh>
          <mesh position={[0, -0.012, 0.056]}>
            <planeGeometry args={[0.12, 0.016]} />
            <meshBasicMaterial color={THEME.colors.minimarketStripeB} />
          </mesh>
          {/* Purchased drink can peeking inside */}
          <mesh position={[0, 0.095, 0]} castShadow>
            <cylinderGeometry args={[0.034, 0.034, 0.105, 14]} />
            <meshStandardMaterial color="#D9483B" roughness={0.35} metalness={0.3} />
          </mesh>
        </group>
      </group>
    );
  }

  if (prop === 'struk_kertas') {
    return (
      <group rotation={layFlatOnSurface ? [-Math.PI / 2, 0, 0.12] : [-0.2, 0, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.095, 0.19, 0.006]} />
          <meshStandardMaterial color="#FAF8F2" roughness={0.85} />
        </mesh>
        {[0.05, 0.02, -0.01, -0.04].map((ry, idx) => (
          <mesh key={idx} position={[0, ry, 0.004]}>
            <planeGeometry args={[0.068, 0.008]} />
            <meshBasicMaterial color={idx === 3 ? '#D94334' : '#475569'} />
          </mesh>
        ))}
      </group>
    );
  }

  if (prop === 'kopi') {
    return (
      <group>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.058, 0.044, 0.165, 18]} />
          <meshStandardMaterial color="#DFBE9B" roughness={0.48} />
        </mesh>
        <mesh position={[0, -0.005, 0]}>
          <cylinderGeometry args={[0.055, 0.05, 0.068, 18]} />
          <meshStandardMaterial color="#3B6F8C" roughness={0.55} />
        </mesh>
        <mesh position={[0, -0.005, 0.053]}>
          <planeGeometry args={[0.054, 0.028]} />
          <meshBasicMaterial color="#FAF8F4" />
        </mesh>
        <mesh position={[0, 0.086, 0]} castShadow>
          <cylinderGeometry args={[0.062, 0.062, 0.02, 18]} />
          <meshStandardMaterial color="#FAF8F4" roughness={0.38} />
        </mesh>
        <mesh position={[0.01, 0.132, 0]} rotation={[0, 0, -0.14]}>
          <cylinderGeometry args={[0.007, 0.007, 0.1, 8]} />
          <meshStandardMaterial color="#252830" roughness={0.5} />
        </mesh>
      </group>
    );
  }

  if (prop === 'minuman_kaleng') {
    return (
      <group>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.046, 0.046, 0.14, 18]} />
          <meshStandardMaterial color="#D9483B" roughness={0.35} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.071, 0]}>
          <cylinderGeometry args={[0.043, 0.045, 0.008, 18]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.25} metalness={0.7} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.047, 0.047, 0.036, 18]} />
          <meshStandardMaterial color="#FAF8F4" roughness={0.4} />
        </mesh>
      </group>
    );
  }

  if (prop === 'roti') {
    return (
      <group>
        <mesh geometry={breadGeom} castShadow receiveShadow>
          <meshStandardMaterial color="#E6B36B" roughness={0.58} />
        </mesh>
        <mesh position={[0, 0.003, 0]}>
          <boxGeometry args={[0.072, 0.098, 0.128]} />
          <meshStandardMaterial color="#D95B43" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.055, 0.075]} />
          <meshBasicMaterial color="#FAF8F4" />
        </mesh>
      </group>
    );
  }

  if (prop === 'cokelat') {
    return (
      <group>
        <mesh geometry={chocoGeom} castShadow receiveShadow>
          <meshStandardMaterial color="#5E3A73" roughness={0.46} />
        </mesh>
        <mesh position={[0.032, 0.002, 0]}>
          <boxGeometry args={[0.04, 0.04, 0.082]} />
          <meshStandardMaterial color="#E7B448" roughness={0.38} metalness={0.25} />
        </mesh>
      </group>
    );
  }

  if (prop === 'scanner_gun') {
    return (
      <group>
        <mesh position={[0, -0.04, -0.02]} rotation={[-0.35, 0, 0]} castShadow>
          <boxGeometry args={[0.036, 0.1, 0.038]} />
          <meshStandardMaterial color="#252A34" roughness={0.55} />
        </mesh>
        <mesh geometry={scannerHeadGeom} position={[0, 0.015, 0.02]} castShadow>
          <meshStandardMaterial color="#343B48" roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.015, 0.086]}>
          <planeGeometry args={[0.048, 0.022]} />
          <meshBasicMaterial color="#FF3B30" toneMapped={false} />
        </mesh>
      </group>
    );
  }

  if (prop === 'keranjang_belanja') {
    return (
      <group rotation={layFlatOnSurface ? [0, 0, 0] : [0, Math.PI / 2, 0]}>
        <mesh geometry={basketBody} castShadow receiveShadow>
          <meshStandardMaterial color="#C94D3B" roughness={0.62} />
        </mesh>
        {/* Rim trim */}
        <mesh position={[0, 0.088, 0]} castShadow>
          <boxGeometry args={[0.295, 0.022, 0.215]} />
          <meshStandardMaterial color="#A83828" roughness={0.58} />
        </mesh>
        {/* Upright Carry Handle (grip bar sits cleanly at y = 0.23 inside hand socket) */}
        <mesh position={[-0.12, 0.16, 0]} castShadow>
          <cylinderGeometry args={[0.01, 0.01, 0.15, 10]} />
          <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.5} />
        </mesh>
        <mesh position={[0.12, 0.16, 0]} castShadow>
          <cylinderGeometry args={[0.01, 0.01, 0.15, 10]} />
          <meshStandardMaterial color="#334155" roughness={0.45} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.23, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.014, 0.014, 0.255, 12]} />
          <meshStandardMaterial color="#1E293B" roughness={0.5} />
        </mesh>
        {/* Groceries inside */}
        <mesh position={[-0.05, 0.11, 0.02]} rotation={[0, 0.2, 0.1]} castShadow>
          <boxGeometry args={[0.085, 0.1, 0.065]} />
          <meshStandardMaterial color="#E7B448" roughness={0.6} />
        </mesh>
        <mesh position={[0.055, 0.1, -0.02]} rotation={[0, -0.3, -0.08]} castShadow>
          <boxGeometry args={[0.075, 0.11, 0.075]} />
          <meshStandardMaterial color="#4C8BA6" roughness={0.6} />
        </mesh>
      </group>
    );
  }

  if (prop === 'kantong_belanja_kecil') {
    return (
      <group>
        <mesh position={[-0.036, 0.145, 0]}>
          <boxGeometry args={[0.015, 0.11, 0.055]} />
          <meshStandardMaterial color="#F2EFE9" roughness={0.65} />
        </mesh>
        <mesh position={[0.036, 0.145, 0]}>
          <boxGeometry args={[0.015, 0.11, 0.055]} />
          <meshStandardMaterial color="#F2EFE9" roughness={0.65} />
        </mesh>
        <mesh geometry={smallBagBodyGeom} castShadow receiveShadow>
          <meshStandardMaterial color="#F5F3EE" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.012, 0.056]}>
          <planeGeometry args={[0.12, 0.02]} />
          <meshBasicMaterial color={THEME.colors.minimarketStripeA} />
        </mesh>
        <mesh position={[0, -0.012, 0.056]}>
          <planeGeometry args={[0.12, 0.016]} />
          <meshBasicMaterial color={THEME.colors.minimarketStripeB} />
        </mesh>
        <mesh position={[0, 0.095, 0]} castShadow>
          <cylinderGeometry args={[0.034, 0.034, 0.105, 14]} />
          <meshStandardMaterial color="#D9483B" roughness={0.35} metalness={0.3} />
        </mesh>
      </group>
    );
  }

  if (prop === 'kantong_belanja') {
    return (
      <group>
        <mesh position={[-0.055, 0.175, 0]}>
          <boxGeometry args={[0.022, 0.11, 0.09]} />
          <meshStandardMaterial color="#F2EFE9" roughness={0.65} />
        </mesh>
        <mesh position={[0.055, 0.175, 0]}>
          <boxGeometry args={[0.022, 0.11, 0.09]} />
          <meshStandardMaterial color="#F2EFE9" roughness={0.65} />
        </mesh>
        <mesh geometry={bagBodyGeom} castShadow receiveShadow>
          <meshStandardMaterial color="#F5F3EE" roughness={0.58} />
        </mesh>
        <mesh position={[0, 0.01, 0.086]}>
          <planeGeometry args={[0.18, 0.028]} />
          <meshBasicMaterial color={THEME.colors.minimarketStripeA} />
        </mesh>
        <mesh position={[0, -0.02, 0.086]}>
          <planeGeometry args={[0.18, 0.022]} />
          <meshBasicMaterial color={THEME.colors.minimarketStripeB} />
        </mesh>
        {/* Items peeking out */}
        <group position={[-0.055, 0.175, 0.01]} rotation={[0.06, 0, 0.12]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.048, 0.04, 0.12, 14]} />
            <meshStandardMaterial color="#3B6F8C" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.065, 0]}>
            <cylinderGeometry args={[0.052, 0.052, 0.018, 14]} />
            <meshStandardMaterial color="#FAF8F4" roughness={0.4} />
          </mesh>
        </group>
        <mesh
          geometry={breadGeom}
          position={[0.045, 0.165, -0.01]}
          rotation={[0.2, -0.25, -0.18]}
          scale={[0.82, 0.82, 0.82]}
          castShadow
        >
          <meshStandardMaterial color="#E6B36B" roughness={0.58} />
        </mesh>
        <mesh
          geometry={chocoGeom}
          position={[0.01, 0.19, 0.04]}
          rotation={[0.85, 0.15, -0.22]}
          castShadow
        >
          <meshStandardMaterial color="#5E3A73" roughness={0.45} />
        </mesh>
      </group>
    );
  }

  if (prop === 'hair_clipper') {
    return (
      <group>
        {/* Clipper matte body */}
        <mesh castShadow>
          <boxGeometry args={[0.042, 0.145, 0.036]} />
          <meshStandardMaterial color="#1E242E" roughness={0.48} />
        </mesh>
        {/* Accent stripe */}
        <mesh position={[0, 0.01, 0.019]}>
          <boxGeometry args={[0.028, 0.08, 0.004]} />
          <meshStandardMaterial color="#D99B4E" roughness={0.35} metalness={0.4} />
        </mesh>
        {/* Metallic clipper blade head */}
        <mesh position={[0, 0.084, 0.006]} castShadow>
          <boxGeometry args={[0.048, 0.026, 0.024]} />
          <meshStandardMaterial color="#C8D0DA" roughness={0.22} metalness={0.78} />
        </mesh>
      </group>
    );
  }

  if (prop === 'barber_scissors') {
    return (
      <group>
        <mesh position={[-0.006, 0.04, 0]} rotation={[0, 0, 0.14]} castShadow>
          <boxGeometry args={[0.008, 0.13, 0.006]} />
          <meshStandardMaterial color="#CED5DF" roughness={0.2} metalness={0.82} />
        </mesh>
        <mesh position={[0.006, 0.04, 0]} rotation={[0, 0, -0.14]} castShadow>
          <boxGeometry args={[0.008, 0.13, 0.006]} />
          <meshStandardMaterial color="#CED5DF" roughness={0.2} metalness={0.82} />
        </mesh>
        <mesh position={[-0.014, -0.03, 0]}>
          <torusGeometry args={[0.014, 0.004, 8, 16]} />
          <meshStandardMaterial color="#252932" roughness={0.4} />
        </mesh>
        <mesh position={[0.014, -0.03, 0]}>
          <torusGeometry args={[0.014, 0.004, 8, 16]} />
          <meshStandardMaterial color="#252932" roughness={0.4} />
        </mesh>
      </group>
    );
  }

  if (prop === 'barber_comb') {
    return (
      <group>
        <mesh castShadow>
          <boxGeometry args={[0.032, 0.16, 0.006]} />
          <meshStandardMaterial color="#20252D" roughness={0.45} />
        </mesh>
        <mesh position={[0.018, 0, 0]}>
          <boxGeometry args={[0.012, 0.14, 0.004]} />
          <meshStandardMaterial color="#D99B4E" roughness={0.45} />
        </mesh>
      </group>
    );
  }

  if (prop === 'spray_bottle') {
    return (
      <group>
        <mesh castShadow>
          <cylinderGeometry args={[0.034, 0.042, 0.14, 14]} />
          <meshStandardMaterial color="#3C82C4" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.09, 0]}>
          <cylinderGeometry args={[0.014, 0.018, 0.04, 10]} />
          <meshStandardMaterial color="#1E222A" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.105, 0.025]}>
          <boxGeometry args={[0.014, 0.016, 0.045]} />
          <meshStandardMaterial color="#1E222A" roughness={0.5} />
        </mesh>
      </group>
    );
  }

  if (prop === 'hand_mirror') {
    return (
      <group>
        <mesh position={[0, -0.06, 0]} castShadow>
          <cylinderGeometry args={[0.012, 0.014, 0.12, 10]} />
          <meshStandardMaterial color="#232730" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.065, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.085, 0.014, 24]} />
          <meshStandardMaterial color="#1D2129" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.065, 0.008]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.004, 24]} />
          <meshStandardMaterial color="#DCE6F0" roughness={0.12} metalness={0.38} />
        </mesh>
      </group>
    );
  }

  if (prop === 'piring_nasi_lauk') {
    return (
      <group>
        {/* Ceramic warteg plate */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.142, 0.098, 0.022, 24]} />
          <meshStandardMaterial color="#FAF8F2" roughness={0.24} />
        </mesh>
        <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.118, 0.132, 24]} />
          <meshStandardMaterial color="#2A9D8F" roughness={0.35} />
        </mesh>
        {/* Steamed white rice mound */}
        <mesh position={[-0.032, 0.026, 0.012]} scale={[1.05, 0.62, 0.95]} castShadow>
          <sphereGeometry args={[0.062, 14, 10]} />
          <meshStandardMaterial color="#FCFBF7" roughness={0.86} />
        </mesh>
        {/* Golden fried chicken piece (Ayam Goreng) */}
        <mesh position={[0.044, 0.026, -0.022]} rotation={[0.18, 0.4, 0.2]} castShadow>
          <capsuleGeometry args={[0.024, 0.044, 6, 10]} />
          <meshStandardMaterial color="#BC6C25" roughness={0.58} />
        </mesh>
        {/* Caramelized orek tempe / rendang bites */}
        {[
          [0.042, 0.022, 0.038],
          [0.062, 0.02, 0.022],
          [0.026, 0.022, 0.052],
        ].map(([lx, ly, lz], i) => (
          <mesh key={i} position={[lx, ly, lz]} rotation={[0.2 * i, 0.5 * i, 0]} castShadow>
            <boxGeometry args={[0.022, 0.016, 0.02]} />
            <meshStandardMaterial color={i === 1 ? '#6D3B1D' : '#582F16'} roughness={0.48} />
          </mesh>
        ))}
        {/* Green stir-fry vegetables */}
        <mesh position={[-0.01, 0.022, -0.054]} scale={[1.2, 0.55, 0.85]} castShadow>
          <sphereGeometry args={[0.032, 10, 8]} />
          <meshStandardMaterial color="#3A7D38" roughness={0.68} />
        </mesh>
        {/* Red sambal dollop */}
        <mesh position={[0.072, 0.018, 0.002]} scale={[1, 0.55, 1]}>
          <sphereGeometry args={[0.015, 10, 8]} />
          <meshStandardMaterial color="#D62828" roughness={0.32} />
        </mesh>
        {/* Stainless spoon */}
        <mesh position={[-0.065, 0.018, -0.02]} rotation={[0.12, 0.45, 0.08]} castShadow>
          <boxGeometry args={[0.014, 0.004, 0.145]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.22} metalness={0.78} />
        </mesh>
      </group>
    );
  }

  if (prop === 'piring_nasi_kosong') {
    return (
      <group>
        {/* Ceramic warteg plate */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.142, 0.098, 0.022, 24]} />
          <meshStandardMaterial color="#FAF8F2" roughness={0.24} />
        </mesh>
        <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.118, 0.132, 24]} />
          <meshStandardMaterial color="#2A9D8F" roughness={0.35} />
        </mesh>
        {/* A few leftover rice grains & sauce smear */}
        {[
          [-0.024, 0.013, 0.015],
          [0.018, 0.013, -0.018],
          [0.032, 0.013, 0.024],
          [-0.012, 0.013, -0.03],
        ].map(([rx, ry, rz], i) => (
          <mesh key={i} position={[rx, ry, rz]} rotation={[0, i * 0.8, 0]}>
            <boxGeometry args={[0.009, 0.005, 0.005]} />
            <meshStandardMaterial color="#F8F7F2" roughness={0.82} />
          </mesh>
        ))}
        {/* Resting stainless spoon */}
        <group position={[-0.035, 0.016, -0.005]} rotation={[0.08, 0.52, 0.05]}>
          <mesh castShadow>
            <boxGeometry args={[0.013, 0.004, 0.135]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.22} metalness={0.78} />
          </mesh>
          <mesh position={[0, 0.001, -0.072]} scale={[1.4, 0.45, 1.8]} castShadow>
            <sphereGeometry args={[0.012, 10, 8]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.22} metalness={0.78} />
          </mesh>
        </group>
      </group>
    );
  }

  if (prop === 'sendok_makan') {
    return (
      <group rotation={[Math.PI / 2, 0, 0]}>
        <mesh position={[0, 0, -0.02]} castShadow>
          <boxGeometry args={[0.012, 0.004, 0.12]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.22} metalness={0.78} />
        </mesh>
        <mesh position={[0, 0.002, -0.088]} scale={[1.35, 0.45, 1.75]} castShadow>
          <sphereGeometry args={[0.012, 10, 8]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.22} metalness={0.78} />
        </mesh>
      </group>
    );
  }

  if (prop === 'es_teh_manis') {
    return (
      <group>
        {/* Sweet amber tea liquid */}
        <mesh position={[0, -0.01, 0]}>
          <cylinderGeometry args={[0.038, 0.03, 0.112, 16]} />
          <meshStandardMaterial color="#9C4D14" roughness={0.18} />
        </mesh>
        {/* Floating ice cubes */}
        <mesh position={[-0.01, 0.044, 0.006]} rotation={[0.25, 0.4, 0.18]}>
          <boxGeometry args={[0.022, 0.018, 0.022]} />
          <meshStandardMaterial color="#E8F6FF" transparent opacity={0.78} roughness={0.12} />
        </mesh>
        <mesh position={[0.014, 0.042, -0.008]} rotation={[-0.2, 0.8, 0.25]}>
          <boxGeometry args={[0.02, 0.016, 0.02]} />
          <meshStandardMaterial color="#E8F6FF" transparent opacity={0.78} roughness={0.12} />
        </mesh>
        {/* Clear warteg glass */}
        <mesh castShadow>
          <cylinderGeometry args={[0.044, 0.034, 0.15, 18]} />
          <meshStandardMaterial
            color="#E6F4FA"
            transparent
            opacity={0.32}
            roughness={0.07}
            metalness={0.18}
            depthWrite={false}
          />
        </mesh>
        {/* Plastic straw */}
        <mesh position={[0.012, 0.055, 0]} rotation={[0, 0, -0.18]} castShadow>
          <cylinderGeometry args={[0.004, 0.004, 0.17, 8]} />
          <meshStandardMaterial color="#EF4444" roughness={0.42} />
        </mesh>
      </group>
    );
  }

  if (prop === 'toples_kerupuk') {
    return (
      <group>
        {/* Jar bottom rim */}
        <mesh position={[0, -0.098, 0]} castShadow>
          <cylinderGeometry args={[0.084, 0.084, 0.014, 20]} />
          <meshStandardMaterial color="#D9382E" roughness={0.45} />
        </mesh>
        {/* Stacked kerupuk putih inside */}
        {[
          [-0.01, -0.058, 0.01, 0.18],
          [0.012, -0.024, -0.01, -0.22],
          [-0.008, 0.012, 0.008, 0.14],
          [0.01, 0.046, -0.006, -0.16],
        ].map(([kx, ky, kz, kr], idx) => (
          <mesh key={idx} position={[kx, ky, kz]} rotation={[Math.PI / 2 + kr, 0.2 * idx, 0]} castShadow>
            <torusGeometry args={[0.036, 0.015, 8, 16]} />
            <meshStandardMaterial color="#F7F0DF" roughness={0.86} />
          </mesh>
        ))}
        {/* Clear plastic jar body */}
        <mesh castShadow>
          <cylinderGeometry args={[0.082, 0.082, 0.195, 22]} />
          <meshStandardMaterial
            color="#ECF6FC"
            transparent
            opacity={0.3}
            roughness={0.09}
            metalness={0.14}
            depthWrite={false}
          />
        </mesh>
        {/* Red snap-on lid */}
        <mesh position={[0, 0.102, 0]} castShadow>
          <cylinderGeometry args={[0.088, 0.088, 0.022, 22]} />
          <meshStandardMaterial color="#D9382E" roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.116, 0]}>
          <cylinderGeometry args={[0.032, 0.036, 0.01, 14]} />
          <meshStandardMaterial color="#B91C1C" roughness={0.45} />
        </mesh>
      </group>
    );
  }

  if (prop === 'uang_15000') {
    const tex10k = getBanknoteTexture('10000');
    const tex5k = getBanknoteTexture('5000');
    return (
      <group rotation={layFlatOnSurface ? [0, 0.14, 0] : [0.42, 0.12, 0]}>
        {/* Rp10.000 note (purple-violet) */}
        <group position={[-0.014, 0, -0.008]} rotation={[0, -0.12, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.16, 0.005, 0.078]} />
            <meshStandardMaterial color="#7B4FA3" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.156, 0.074]} />
            <meshStandardMaterial map={tex10k} roughness={0.58} />
          </mesh>
        </group>
        {/* Rp5.000 note (warm ochre-gold) fanned cleanly on top */}
        <group position={[0.022, 0.006, 0.024]} rotation={[0, 0.22, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.156, 0.005, 0.076]} />
            <meshStandardMaterial color="#C7823B" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.152, 0.072]} />
            <meshStandardMaterial map={tex5k} roughness={0.58} />
          </mesh>
        </group>
      </group>
    );
  }

  if (prop === 'stiker_cash_only') {
    return (
      <group>
        <mesh castShadow>
          <boxGeometry args={[0.19, 0.13, 0.008]} />
          <meshStandardMaterial color="#FAF7F0" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.038, 0.005]}>
          <planeGeometry args={[0.172, 0.036]} />
          <meshBasicMaterial color="#D92D20" />
        </mesh>
        <mesh position={[0, -0.01, 0.005]}>
          <planeGeometry args={[0.15, 0.022]} />
          <meshBasicMaterial color="#141923" />
        </mesh>
        <mesh position={[0, -0.04, 0.005]}>
          <planeGeometry args={[0.12, 0.014]} />
          <meshBasicMaterial color="#D92D20" />
        </mesh>
      </group>
    );
  }

  if (prop === 'cup_kopi_regular') {
    return (
      <group>
        {/* Iced kopi susu liquid */}
        <mesh position={[0, -0.01, 0]}>
          <cylinderGeometry args={[0.042, 0.032, 0.1, 18]} />
          <meshStandardMaterial color="#C68B59" roughness={0.28} />
        </mesh>
        {/* Ice cubes */}
        <mesh position={[-0.008, 0.038, 0.006]} rotation={[0.2, 0.4, 0.15]}>
          <boxGeometry args={[0.02, 0.018, 0.02]} />
          <meshStandardMaterial color="#EEF8FF" transparent opacity={0.78} roughness={0.12} />
        </mesh>
        {/* Clear cup */}
        <mesh castShadow>
          <cylinderGeometry args={[0.046, 0.035, 0.13, 18]} />
          <meshStandardMaterial color="#ECF6FC" transparent opacity={0.32} roughness={0.08} metalness={0.15} depthWrite={false} />
        </mesh>
        {/* Cafe sleeve */}
        <mesh position={[0, -0.006, 0]}>
          <cylinderGeometry args={[0.043, 0.038, 0.045, 18]} />
          <meshStandardMaterial color="#3F6251" roughness={0.72} />
        </mesh>
        {/* Flat lid */}
        <mesh position={[0, 0.068, 0]} castShadow>
          <cylinderGeometry args={[0.049, 0.049, 0.012, 18]} />
          <meshStandardMaterial color="#FAF8F4" roughness={0.35} />
        </mesh>
        {/* Straw */}
        <mesh position={[0.01, 0.095, 0]} rotation={[0, 0, -0.14]} castShadow>
          <cylinderGeometry args={[0.004, 0.004, 0.09, 8]} />
          <meshStandardMaterial color="#1E293B" roughness={0.45} />
        </mesh>
      </group>
    );
  }

  if (prop === 'cup_kopi_less_ice') {
    return (
      <group>
        {/* Half-empty kopi susu liquid (fills only lower ~45% so top half is conspicuously air) */}
        <mesh position={[0, -0.036, 0]}>
          <cylinderGeometry args={[0.0385, 0.032, 0.054, 18]} />
          <meshStandardMaterial color="#9E5E30" roughness={0.28} />
        </mesh>
        {/* Single small ice cube floating right at the halfway liquid line */}
        <mesh position={[0.006, -0.007, 0.004]} rotation={[0.18, 0.55, 0.12]}>
          <boxGeometry args={[0.018, 0.014, 0.018]} />
          <meshStandardMaterial color="#EEF8FF" transparent opacity={0.86} roughness={0.12} />
        </mesh>
        {/* Full-height clear cup so empty upper half is unmistakable */}
        <mesh castShadow>
          <cylinderGeometry args={[0.046, 0.035, 0.13, 18]} />
          <meshStandardMaterial color="#ECF6FC" transparent opacity={0.22} roughness={0.08} metalness={0.15} depthWrite={false} />
        </mesh>
        {/* Low slim sleeve near bottom only, leaving halfway line uncovered */}
        <mesh position={[0, -0.046, 0]}>
          <cylinderGeometry args={[0.039, 0.036, 0.022, 18]} />
          <meshStandardMaterial color="#3F6251" roughness={0.72} />
        </mesh>
        {/* Flat lid */}
        <mesh position={[0, 0.068, 0]} castShadow>
          <cylinderGeometry args={[0.049, 0.049, 0.012, 18]} />
          <meshStandardMaterial color="#FAF8F4" roughness={0.35} />
        </mesh>
        {/* Straw */}
        <mesh position={[0.01, 0.095, 0]} rotation={[0, 0, -0.14]} castShadow>
          <cylinderGeometry args={[0.004, 0.004, 0.09, 8]} />
          <meshStandardMaterial color="#1E293B" roughness={0.45} />
        </mesh>
      </group>
    );
  }

  if (prop === 'cup_kopi_large') {
    return (
      <group>
        {/* Coffee liquid (noticeably heavier on ice at top!) */}
        <mesh position={[0, -0.028, 0]}>
          <cylinderGeometry args={[0.046, 0.036, 0.105, 18]} />
          <meshStandardMaterial color="#B87A48" roughness={0.28} />
        </mesh>
        {/* Extra stacked ice cubes filling upper half */}
        {[
          [-0.012, 0.038, 0.008],
          [0.014, 0.046, -0.006],
          [-0.004, 0.062, -0.01],
          [0.01, 0.072, 0.01],
        ].map(([ix, iy, iz], idx) => (
          <mesh key={idx} position={[ix, iy, iz]} rotation={[0.2 * idx, 0.5 * idx, 0.18]}>
            <boxGeometry args={[0.024, 0.02, 0.024]} />
            <meshStandardMaterial color="#EAF6FF" transparent opacity={0.82} roughness={0.1} />
          </mesh>
        ))}
        {/* Taller clear cup */}
        <mesh castShadow>
          <cylinderGeometry args={[0.056, 0.04, 0.185, 20]} />
          <meshStandardMaterial color="#ECF6FC" transparent opacity={0.3} roughness={0.08} metalness={0.15} depthWrite={false} />
        </mesh>
        {/* Darker emerald sleeve */}
        <mesh position={[0, -0.012, 0]}>
          <cylinderGeometry args={[0.05, 0.044, 0.058, 20]} />
          <meshStandardMaterial color="#234235" roughness={0.72} />
        </mesh>
        {/* Dome lid */}
        <mesh position={[0, 0.096, 0]} castShadow>
          <cylinderGeometry args={[0.059, 0.059, 0.014, 20]} />
          <meshStandardMaterial color="#FAF8F4" roughness={0.35} />
        </mesh>
        {/* Tall straw */}
        <mesh position={[0.012, 0.13, 0]} rotation={[0, 0, -0.12]} castShadow>
          <cylinderGeometry args={[0.0045, 0.0045, 0.1, 8]} />
          <meshStandardMaterial color="#D97706" roughness={0.45} />
        </mesh>
      </group>
    );
  }

  if (prop === 'papan_promo_kafe') {
    const qrisTex = getQrisStandTexture();
    return (
      <group>
        {/* Walnut Wooden Base */}
        <mesh geometry={qrisBaseGeom} position={[0, -0.061, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#5A3820" roughness={0.55} />
        </mesh>
        {/* Clear Bevelled Acrylic Stand Frame */}
        <mesh position={[0, 0.012, 0]} rotation={[-0.12, 0, 0]} castShadow>
          <boxGeometry args={[0.124, 0.136, 0.01]} />
          <meshPhysicalMaterial
            color="#F5FAFC"
            roughness={0.14}
            metalness={0.05}
            clearcoat={0.75}
            clearcoatRoughness={0.12}
          />
        </mesh>
        {/* Crisp Readable QRIS Face (+Z toward Customer) */}
        <mesh position={[0, 0.012, 0.0062]} rotation={[-0.12, 0, 0]}>
          <planeGeometry args={[0.112, 0.124]} />
          <meshBasicMaterial map={qrisTex} />
        </mesh>
        {/* Clean Green-Walnut Back Plate (-Z toward Barista so never blank white!) */}
        <mesh position={[0, 0.012, -0.0062]} rotation={[0.12, Math.PI, 0]}>
          <planeGeometry args={[0.112, 0.124]} />
          <meshStandardMaterial color="#2E5344" roughness={0.62} />
        </mesh>
      </group>
    );
  }

  if (prop === 'mesin_edc') {
    const edcTex = getEdcScreenTexture();
    return (
      <group>
        {/* Matte-Black Bevelled EDC Terminal Body */}
        <mesh geometry={edcBodyGeom} castShadow receiveShadow>
          <meshStandardMaterial color="#181C24" roughness={0.28} metalness={0.22} />
        </mesh>
        {/* Thermal Receipt Roll Hump & Paper Lip at Top (-Z) */}
        <mesh position={[0, 0.02, -0.048]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.078, 14]} />
          <meshStandardMaterial color="#222733" roughness={0.32} metalness={0.18} />
        </mesh>
        <mesh position={[0, 0.036, -0.054]} rotation={[-0.35, 0, 0]}>
          <boxGeometry args={[0.054, 0.024, 0.003]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.8} />
        </mesh>
        {/* Softly Glowing LCD Screen */}
        <mesh position={[0, 0.02, -0.014]} rotation={[-Math.PI / 2 + 0.12, 0, 0]}>
          <planeGeometry args={[0.074, 0.046]} />
          <meshStandardMaterial
            map={edcTex}
            emissive="#10B981"
            emissiveIntensity={0.32}
            roughness={0.18}
          />
        </mesh>
        {/* Tactile Keypad Buttons (3x3 Gray + Red/Yellow/Green Action Row) */}
        {[0, 1, 2].map((r) =>
          [-0.024, 0, 0.024].map((kx, c) => (
            <mesh key={`k_${r}_${c}`} position={[kx, 0.019, 0.022 + r * 0.013]}>
              <boxGeometry args={[0.018, 0.005, 0.009]} />
              <meshStandardMaterial color="#334155" roughness={0.48} />
            </mesh>
          )),
        )}
        {[
          [-0.024, '#EF4444'],
          [0, '#F59E0B'],
          [0.024, '#10B981'],
        ].map(([kx, col], i) => (
          <mesh key={`act_${i}`} position={[kx as number, 0.0195, 0.062]}>
            <boxGeometry args={[0.018, 0.006, 0.009]} />
            <meshStandardMaterial color={col as string} roughness={0.4} />
          </mesh>
        ))}
      </group>
    );
  }

  if (prop === 'cup_mie_instan') {
    const steamWave = Math.sin(t * 2.8) * 0.008;
    return (
      <group>
        {/* Tapered Instant Noodle Cup Body */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.048, 0.036, 0.112, 20]} />
          <meshStandardMaterial color="#DC2626" roughness={0.55} />
        </mesh>
        {/* Cream Flavor Band */}
        <mesh position={[0, 0.006, 0]}>
          <cylinderGeometry args={[0.0445, 0.0405, 0.044, 20]} />
          <meshStandardMaterial color="#FEF3C7" roughness={0.5} />
        </mesh>
        {/* Rolled Lip Rim */}
        <mesh position={[0, 0.056, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.048, 0.0045, 8, 22]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.42} />
        </mesh>
        {/* Broth & Wavy Noodles Inside */}
        <mesh position={[0, 0.044, 0]}>
          <cylinderGeometry args={[0.044, 0.044, 0.008, 18]} />
          <meshStandardMaterial color="#D97706" roughness={0.28} />
        </mesh>
        <mesh position={[0.004, 0.049, -0.002]} rotation={[Math.PI / 2, 0, 0.4]}>
          <torusGeometry args={[0.022, 0.0055, 6, 16]} />
          <meshStandardMaterial color="#FDE047" roughness={0.62} />
        </mesh>
        {/* Half-Peeled Foil Lid */}
        <mesh position={[0, 0.068, -0.032]} rotation={[-0.68, 0, 0]} castShadow>
          <cylinderGeometry args={[0.046, 0.046, 0.002, 18, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.26} metalness={0.65} />
        </mesh>
        {/* Plastic Fork sticking out */}
        <mesh position={[0.018, 0.072, 0.006]} rotation={[0.18, 0, -0.34]} castShadow>
          <boxGeometry args={[0.01, 0.11, 0.004]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
        </mesh>
        {/* Subtle Wisps of Rising Steam */}
        <mesh position={[-0.01 + steamWave, 0.095, 0]}>
          <sphereGeometry args={[0.012, 8, 8]} />
          <meshBasicMaterial color="#FFF7ED" transparent opacity={0.22} depthWrite={false} />
        </mesh>
      </group>
    );
  }

  if (prop === 'mug_kopi_kos') {
    return (
      <group>
        {/* Ceramic Kosan Coffee Mug (Terracotta-Cream Glaze) */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.044, 0.041, 0.098, 22]} />
          <meshPhysicalMaterial
            color="#E7D8C3"
            roughness={0.24}
            clearcoat={0.55}
            clearcoatRoughness={0.18}
          />
        </mesh>
        {/* Terracotta Dipped Bottom Half */}
        <mesh position={[0, -0.024, 0]}>
          <cylinderGeometry args={[0.0432, 0.0415, 0.048, 22]} />
          <meshStandardMaterial color="#B85D3B" roughness={0.74} />
        </mesh>
        {/* C-Handle */}
        <mesh position={[0.046, 0.002, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
          <torusGeometry args={[0.026, 0.0065, 10, 18, Math.PI]} />
          <meshPhysicalMaterial color="#E7D8C3" roughness={0.24} clearcoat={0.5} />
        </mesh>
        {/* Dark Black Coffee Meniscus */}
        <mesh position={[0, 0.042, 0]}>
          <cylinderGeometry args={[0.039, 0.039, 0.004, 18]} />
          <meshPhysicalMaterial color="#24130B" roughness={0.08} clearcoat={0.9} />
        </mesh>
        {/* Metal Spoon Resting Inside */}
        <mesh position={[-0.016, 0.058, 0.006]} rotation={[0.12, 0.2, 0.36]}>
          <cylinderGeometry args={[0.0025, 0.003, 0.095, 8]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.22} metalness={0.85} />
        </mesh>
      </group>
    );
  }

  if (prop === 'kertas_tagihan_kos') {
    return (
      <group>
        {/* Cream Invoice Sheet + Bold Red "TAGIHAN KOS" Header Band */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.17, 0.005, 0.22]} />
          <meshStandardMaterial color="#FAF5EB" roughness={0.84} />
        </mesh>
        <mesh position={[0, 0.0032, -0.072]}>
          <boxGeometry args={[0.145, 0.001, 0.032]} />
          <meshStandardMaterial color="#DC2626" roughness={0.7} />
        </mesh>
        {/* Printed Invoice Lines */}
        {[-0.025, 0.005, 0.035, 0.068].map((lz, i) => (
          <mesh key={`inv_${i}`} position={[-0.01, 0.0032, lz]}>
            <boxGeometry args={[i === 3 ? 0.09 : 0.13, 0.0008, 0.008]} />
            <meshStandardMaterial color={i === 3 ? '#B91C1C' : '#64748B'} roughness={0.8} />
          </mesh>
        ))}
        {/* Red Stamp Mark */}
        <mesh position={[0.038, 0.0034, 0.064]} rotation={[-Math.PI / 2, 0, -0.28]}>
          <ringGeometry args={[0.015, 0.021, 18]} />
          <meshBasicMaterial color="#DC2626" />
        </mesh>
      </group>
    );
  }

  if (prop === 'laptop_terbuka') {
    return (
      <group>
        {/* Slim Brushed Aluminum Laptop Base */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.28, 0.012, 0.195]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.32} metalness={0.72} />
        </mesh>
        {/* Dark Keyboard Deck */}
        <mesh position={[0, 0.0068, -0.012]}>
          <boxGeometry args={[0.235, 0.002, 0.092]} />
          <meshStandardMaterial color="#1E293B" roughness={0.55} />
        </mesh>
        {/* Trackpad */}
        <mesh position={[0, 0.0066, 0.056]}>
          <boxGeometry args={[0.078, 0.0015, 0.048]} />
          <meshStandardMaterial color="#64748B" roughness={0.28} metalness={0.5} />
        </mesh>
        {/* Hinged Screen Lid Tilted 108 deg */}
        <group position={[0, 0.006, -0.094]} rotation={[-0.28, 0, 0]}>
          <mesh position={[0, 0.092, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.28, 0.184, 0.008]} />
            <meshStandardMaterial color="#94A3B8" roughness={0.32} metalness={0.72} />
          </mesh>
          <mesh position={[0, 0.092, 0.0046]}>
            <planeGeometry args={[0.262, 0.166]} />
            <meshStandardMaterial
              color="#0F172A"
              emissive="#38BDF8"
              emissiveIntensity={0.48}
              roughness={0.14}
            />
          </mesh>
        </group>
      </group>
    );
  }

  return null;
};

// ============================================================================
// HAND-SOCKET PROP ADAPTER (Locked to Character Left/Right Forearm Palm)
// ============================================================================

interface HandPropProps {
  prop: PropId;
  frame: number;
  fps: number;
  hand?: 'left' | 'right';
  phoneGlowFace?: boolean;
  propScale?: number;
}

export const HandProp: React.FC<HandPropProps> = ({
  prop,
  frame,
  fps,
  hand = 'right',
  phoneGlowFace = false,
  propScale = 1,
}) => {
  if (prop === 'none' || propScale <= 0.02) return null;
  const t = frame / fps;
  const mirror = hand === 'left' ? -1 : 1;

  const isPhone = prop.startsWith('smartphone_');
  const isReceipt = prop === 'smartphone_receipt';
  const isGreen5g = prop === 'smartphone_5g_green';

  let pos: [number, number, number] = [0.01 * mirror, -0.02, 0.05];
  let rot: [number, number, number] = [0.15, 0, 0];

  if (isPhone) {
    pos = [0.004 * mirror, -0.006, 0.024];
    rot = isReceipt
      ? [-0.28, -0.1 * mirror, 0.02 * mirror]
      : isGreen5g
        ? [-0.08, -0.16 * mirror, 0.06 * mirror]
        : [-0.26, -0.18 * mirror, 0.05 * mirror];
  } else if (prop === 'cokelat' || prop === 'roti') {
    pos = [0.01 * mirror, -0.025, 0.042];
    rot = [0.32, 0.1 * mirror, 0];
  } else if (
    prop === 'dompet' ||
    prop === 'dompet_kosong' ||
    prop === 'uang_tunai' ||
    prop === 'uang_2000' ||
    prop === 'uang_15000' ||
    prop === 'kartu_member'
  ) {
    pos = [0.01 * mirror, -0.02, 0.045];
    rot = prop === 'dompet_kosong' ? [0.46, -0.32 * mirror, 0.1 * mirror] : [0.15, 0.2 * mirror, -0.08 * mirror];
  } else if (prop === 'toples_donasi') {
    pos = [0.01 * mirror, -0.03, 0.07];
    rot = [0.1, 0, 0];
  } else if (prop === 'peluit_parkir') {
    pos = [0.006 * mirror, -0.014, 0.044];
    rot = [0.25, 0, 0];
  } else if (prop === 'kunci_motor' || prop === 'kunci_dan_kantong') {
    pos = [0.006 * mirror, -0.016, 0.048];
    rot = [0.12, 0.18 * mirror, 0];
  } else if (
    prop === 'kopi' ||
    prop === 'minuman_kaleng' ||
    prop === 'es_teh_manis' ||
    prop === 'cup_kopi_regular' ||
    prop === 'cup_kopi_less_ice' ||
    prop === 'cup_kopi_large'
  ) {
    pos = [0.01 * mirror, -0.03, 0.055];
    rot = [0.18, 0, 0];
  } else if (prop === 'scanner_gun') {
    pos = [0, -0.02, 0.05];
    rot = [0.45, 0, 0];
  } else if (prop === 'keranjang_belanja') {
    pos = [0.03 * mirror, -0.23, 0.01];
    rot = [0, 0, 0];
  } else if (prop === 'kantong_belanja') {
    pos = [-0.03 * mirror, -0.22, 0.02];
    rot = [0.08, 0.12 * mirror, Math.sin(t * 3.4) * 0.04];
  } else if (prop === 'kantong_belanja_kecil') {
    pos = [-0.01 * mirror, -0.19, 0.02];
    rot = [0.06, 0.1 * mirror, Math.sin(t * 3.4) * 0.035];
  } else if (prop === 'hair_clipper') {
    pos = [0.005 * mirror, -0.015, 0.048];
    rot = [0.42, 0, 0];
  } else if (prop === 'barber_scissors' || prop === 'barber_comb') {
    pos = [0.005 * mirror, -0.01, 0.045];
    rot = [0.3, 0, 0];
  } else if (prop === 'spray_bottle') {
    pos = [0.008 * mirror, -0.02, 0.05];
    rot = [0.15, 0, 0];
  } else if (prop === 'hand_mirror') {
    pos = [0.005 * mirror, -0.01, 0.045];
    rot = [-0.15, 0, 0];
  }

  return (
    <group position={pos} rotation={rot} scale={[propScale, propScale, propScale]}>
      <PropMesh prop={prop} frame={frame} fps={fps} />
      {phoneGlowFace && (
        <pointLight
          position={[0, 0.06, 0.12]}
          color="#66B5FF"
          intensity={0.38}
          distance={1.05}
          decay={1.8}
        />
      )}
    </group>
  );
};

// ============================================================================
// UNIVERSAL SURFACE / TABLE SLOT PROP (Any PropId on Any Counter/Table Slot!)
// ============================================================================

interface SurfacePropProps {
  prop: PropId;
  slotPosition: [number, number, number];
  rotationY?: number;
  propScale?: number;
  offset?: [number, number, number];
  anim?: SurfacePropAnim;
  framesIntoBeat: number;
  frame: number;
  fps: number;
}

export const SurfaceProp: React.FC<SurfacePropProps> = ({
  prop,
  slotPosition,
  rotationY = 0,
  propScale = 1,
  offset,
  anim = 'none',
  framesIntoBeat,
  frame,
  fps,
}) => {
  const shadowTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    if (ctx) {
      const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
      g.addColorStop(0, 'rgba(12, 15, 22, 0.56)');
      g.addColorStop(1, 'rgba(12, 15, 22, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
    }
    return new THREE.CanvasTexture(c);
  }, []);

  useEffect(() => {
    return () => {
      shadowTex.dispose();
    };
  }, [shadowTex]);

  if (prop === 'none') return null;

  const enter =
    anim === 'none'
      ? 1
      : spring({
          frame: Math.max(0, framesIntoBeat - 3),
          fps,
          config: anim === 'pop' ? THEME.springs.punch : THEME.springs.snappy,
          durationInFrames: 15,
        });

  const restY = SURFACE_REST_Y[prop] ?? 0.05;
  const deltaY =
    anim === 'place_down'
      ? interpolate(enter, [0, 1], [0.14, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;
  const deltaZ =
    anim === 'slide_from_npc'
      ? interpolate(enter, [0, 1], [-0.34, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : anim === 'slide_from_hero'
        ? interpolate(enter, [0, 1], [0.28, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : 0;
  const scale =
    anim === 'pop' || anim === 'place_down'
      ? interpolate(enter, [0, 1], [0.4, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 1;

  const finalScale = scale * propScale;
  const ox = offset?.[0] ?? 0;
  const oy = offset?.[1] ?? 0;
  const oz = offset?.[2] ?? 0;

  return (
    <group position={[slotPosition[0] + ox, slotPosition[1] + oy, slotPosition[2] + oz + deltaZ]}>
      {/* Grounded Table Contact Shadow */}
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.22 * propScale, 0.22 * propScale]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
      </mesh>
      <group
        position={[0, restY * propScale + deltaY, 0]}
        rotation={[0, rotationY, 0]}
        scale={[finalScale, finalScale, finalScale]}
      >
        <PropMesh prop={prop} frame={frame} fps={fps} layFlatOnSurface />
      </group>
    </group>
  );
};
