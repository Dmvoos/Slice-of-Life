import React from 'react';
import { interpolate, spring } from 'remotion';
import { THEME } from '../theme';
import { FONT_FAMILIES } from '../fonts';
import type { UiOverlay } from '../schema/timeline.schema';

interface GlassOverlayProps {
  overlay: UiOverlay;
  framesIntoBeat: number;
  beatDurationFrames: number;
  fps: number;
}

const ACCENT_MAP = {
  danger: THEME.colors.heroAccent,
  warn: THEME.colors.accentWarn,
  calm: THEME.colors.accentCalm,
} as const;

export const isLargeGlassOverlay = (overlay: UiOverlay): boolean => {
  if (overlay.type === 'none' || overlay.type === 'glass_signal_toast') return false;
  if (
    (overlay.type === 'glass_overthinking_card' || overlay.type === 'glass_anchor_punchline') &&
    (overlay.theme === 'light' || overlay.theme === 'danger')
  ) {
    return false;
  }
  return true;
};

export const GlassOverlay: React.FC<GlassOverlayProps> = ({
  overlay,
  framesIntoBeat,
  beatDurationFrames,
  fps,
}) => {
  if (overlay.type === 'none') return null;

  // Entrances: 3 properties together via spring (opacity + translateY + scale)
  const enter = spring({
    frame: framesIntoBeat,
    fps,
    config: THEME.springs.glassEnter,
    durationInFrames: 16,
  });

  // Exits: faster than entrances (8 frames before beat end)
  const exitStart = Math.max(12, beatDurationFrames - 8);
  const exitProgress = interpolate(framesIntoBeat, [exitStart, beatDurationFrames], [0, 1], {
    easing: THEME.easings.inCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const opacity = enter * (1 - exitProgress);
  const translateY =
    interpolate(enter, [0, 1], [36, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) +
    interpolate(exitProgress, [0, 1], [0, -18], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  const scale =
    interpolate(enter, [0, 1], [0.92, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) *
    interpolate(exitProgress, [0, 1], [1, 0.96], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  // Subtle idle float for cards on screen > 2s
  const idleFloat = Math.sin((framesIntoBeat / fps) * 2.4) * 3;

  const baseCardStyle: React.CSSProperties = {
    background: THEME.colors.glassBg,
    backdropFilter: 'blur(24px) saturate(150%)',
    WebkitBackdropFilter: 'blur(24px) saturate(150%)',
    border: `1.5px solid ${THEME.colors.glassBorder}`,
    boxShadow: `0 24px 60px rgba(0, 0, 0, 0.48), inset 0 1px 0 ${THEME.colors.glassInnerHighlight}`,
    borderRadius: 28,
    color: THEME.colors.textPrimary,
    fontFamily: FONT_FAMILIES.body,
    opacity,
    transform: `translateY(${translateY + idleFloat}px) scale(${scale})`,
  };

  // ---------------------------------------------------------------------------
  // 0. UNIVERSAL MACRO INSERT LAYAR HP (Multi-Theme: Success / Danger / Warn / Info)
  // ---------------------------------------------------------------------------
  if (overlay.type === 'phone_receipt_insert') {
    const phoneTheme = overlay.theme ?? 'success';
    const themeBanner =
      phoneTheme === 'danger'
        ? {
            bg: 'linear-gradient(135deg, #DC2626 0%, #991B1B 100%)',
            shadow: 'rgba(220, 38, 38, 0.28)',
            defaultHeader: 'PEMBAYARAN GAGAL',
            amountColor: '#B91C1C',
          }
        : phoneTheme === 'warn'
          ? {
              bg: 'linear-gradient(135deg, #D97706 0%, #B45309 100%)',
              shadow: 'rgba(217, 119, 6, 0.28)',
              defaultHeader: 'MENUNGGU KONFIRMASI',
              amountColor: '#0F172A',
            }
          : phoneTheme === 'info'
            ? {
                bg: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
                shadow: 'rgba(37, 99, 235, 0.28)',
                defaultHeader: 'NOTIFIKASI BARU',
                amountColor: '#0F172A',
              }
            : {
                bg: 'linear-gradient(135deg, #0D9F6E 0%, #087F5B 100%)',
                shadow: 'rgba(13, 159, 110, 0.26)',
                defaultHeader: 'PEMBAYARAN BERHASIL',
                amountColor: '#0F172A',
              };

    const phoneSlideEnter = spring({
      frame: framesIntoBeat,
      fps,
      config: THEME.springs.snappy,
      durationInFrames: 11,
    });
    const phoneSlideExit = interpolate(
      framesIntoBeat,
      [Math.max(14, beatDurationFrames - 7), beatDurationFrames],
      [0, 1],
      {
        easing: THEME.easings.inCubic,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      },
    );
    const backdropOpacity =
      interpolate(framesIntoBeat, [0, 4], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      }) *
      (1 - phoneSlideExit);
    const phoneSlideY =
      interpolate(phoneSlideEnter, [0, 1], [980, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      }) +
      interpolate(phoneSlideExit, [0, 1], [0, 980], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
    const phoneTilt = interpolate(phoneSlideEnter, [0, 1], [3.2, -0.6], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const checkScale = spring({
      frame: Math.max(0, framesIntoBeat - 4),
      fps,
      config: THEME.springs.punch,
      durationInFrames: 14,
    });
    const glintX = interpolate(framesIntoBeat, [0, Math.max(30, beatDurationFrames)], [-220, 920], {
      easing: THEME.easings.outCubic,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    const items = overlay.items ?? [];

    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(8, 12, 20, 0.78)',
          backdropFilter: 'blur(22px)',
          WebkitBackdropFilter: 'blur(22px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: 270,
          paddingBottom: 310,
          opacity: backdropOpacity,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 790,
            height: 1310,
            borderRadius: 68,
            padding: 20,
            background: 'linear-gradient(145deg, #2B313D 0%, #141821 55%, #232936 100%)',
            boxShadow:
              '0 42px 110px rgba(0, 0, 0, 0.76), 0 0 60px rgba(130, 198, 255, 0.22), inset 0 2px 3px rgba(255,255,255,0.22)',
            transform: `translateY(${phoneSlideY + idleFloat * 0.6}px) rotate(${phoneTilt}deg)`,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              position: 'relative',
              flex: 1,
              borderRadius: 50,
              background: 'linear-gradient(180deg, #F4F8FD 0%, #FFFFFF 34%, #F2F5FA 100%)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              padding: '28px 44px 36px',
              color: '#141923',
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: -120,
                left: glintX,
                width: 150,
                height: 1650,
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.55) 50%, transparent 100%)',
                transform: 'rotate(18deg)',
                pointerEvents: 'none',
              }}
            />

            {/* Top Phone Status Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 24,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_FAMILIES.mono,
                  fontSize: 22,
                  fontWeight: 700,
                  color: '#3A4354',
                }}
              >
                08:14
              </span>
              <div
                style={{
                  width: 148,
                  height: 30,
                  borderRadius: 99,
                  background: '#12151C',
                }}
              />
              <span
                style={{
                  fontFamily: FONT_FAMILIES.mono,
                  fontSize: 21,
                  fontWeight: 700,
                  color: '#3A4354',
                }}
              >
                5G • 94%
              </span>
            </div>

            {/* Multi-Theme Status Banner */}
            <div
              style={{
                background: themeBanner.bg,
                borderRadius: 28,
                padding: '24px 28px',
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                color: '#FFFFFF',
                boxShadow: `0 16px 34px ${themeBanner.shadow}`,
                marginBottom: 26,
              }}
            >
              <div
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 99,
                  background: 'rgba(255,255,255,0.22)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transform: `scale(${checkScale})`,
                  flexShrink: 0,
                }}
              >
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
                  {phoneTheme === 'danger' ? (
                    <path
                      d="M6 6l12 12M18 6L6 18"
                      stroke="#FFFFFF"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                  ) : phoneTheme === 'warn' ? (
                    <path
                      d="M12 7v6m0 4h.01"
                      stroke="#FFFFFF"
                      strokeWidth="3.4"
                      strokeLinecap="round"
                    />
                  ) : phoneTheme === 'info' ? (
                    <path
                      d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"
                      stroke="#FFFFFF"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ) : (
                    <path
                      d="M5 13l4 4L19 7"
                      stroke="#FFFFFF"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                </svg>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span
                  style={{
                    fontFamily: FONT_FAMILIES.display,
                    fontSize: 28,
                    fontWeight: 800,
                    letterSpacing: '0.03em',
                  }}
                >
                  {overlay.statusHeader ?? themeBanner.defaultHeader}
                </span>
                <span
                  style={{
                    fontFamily: FONT_FAMILIES.mono,
                    fontSize: 20,
                    fontWeight: 600,
                    color: 'rgba(255,255,255,0.88)',
                  }}
                >
                  {overlay.merchantName ?? 'E-WALLET • TRANSAKSI'}
                </span>
              </div>
            </div>

            {/* Hero Primary Value / Nominal */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '12px 0 24px',
                borderBottom: '2.5px dashed #CBD5E1',
                marginBottom: 24,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_FAMILIES.mono,
                  fontSize: 21,
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  color: '#64748B',
                  marginBottom: 6,
                }}
              >
                {overlay.amountLabel ?? 'TOTAL SALDO TERPOTONG'}
              </span>
              <span
                style={{
                  fontFamily: FONT_FAMILIES.display,
                  fontSize: 96,
                  fontWeight: 800,
                  lineHeight: 1.0,
                  letterSpacing: '-0.03em',
                  fontVariantNumeric: 'tabular-nums',
                  color: themeBanner.amountColor,
                }}
              >
                {overlay.totalAmount}
              </span>
            </div>

            {/* Optional Message Body (for Chat / Alert / Declined Reason) */}
            {overlay.messageBody && (
              <div
                style={{
                  padding: '22px 24px',
                  borderRadius: 20,
                  background: '#F1F5F9',
                  border: '1.5px solid #CBD5E1',
                  fontSize: 30,
                  fontWeight: 600,
                  lineHeight: 1.38,
                  color: '#1E293B',
                  marginBottom: 18,
                }}
              >
                {overlay.messageBody}
              </div>
            )}

            {/* Optional Line Items List */}
            {items.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 18,
                  flex: 1,
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_FAMILIES.mono,
                    fontSize: 20,
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    color: '#64748B',
                  }}
                >
                  {overlay.itemsLabel ?? `RINCIAN E-STRUK (${items.length} ITEM)`}
                </span>

                {items.map((item, idx) => {
                  const rowEnter = spring({
                    frame: Math.max(0, framesIntoBeat - 4 - idx * 3),
                    fps,
                    config: THEME.springs.snappy,
                    durationInFrames: 12,
                  });
                  return (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px 18px',
                        borderRadius: 16,
                        background: item.isPromo ? 'rgba(255, 84, 71, 0.09)' : '#F1F5F9',
                        border: item.isPromo
                          ? '1.5px solid rgba(255, 84, 71, 0.28)'
                          : '1.5px solid #E2E8F0',
                        opacity: rowEnter,
                        transform: `translateX(${interpolate(rowEnter, [0, 1], [20, 0], {
                          extrapolateLeft: 'clamp',
                          extrapolateRight: 'clamp',
                        })}px)`,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: 99,
                            background: item.isPromo ? THEME.colors.heroAccent : '#475569',
                            flexShrink: 0,
                          }}
                        />
                        <span
                          style={{
                            fontFamily: FONT_FAMILIES.body,
                            fontSize: 30,
                            fontWeight: 700,
                            color: '#1E293B',
                          }}
                        >
                          {item.name}
                        </span>
                      </div>
                      <span
                        style={{
                          fontFamily: FONT_FAMILIES.mono,
                          fontSize: 31,
                          fontWeight: 800,
                          fontVariantNumeric: 'tabular-nums',
                          color: item.isPromo ? '#D9382C' : '#0F172A',
                        }}
                      >
                        {item.price}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Fully Data-Driven Footer Bar (Zero Hardcoded Percentages!) */}
            {(overlay.footerNote || overlay.footerBadge) && (
              <div
                style={{
                  marginTop: 'auto',
                  padding: '16px 22px',
                  borderRadius: 18,
                  background: '#1E293B',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span
                  style={{
                    fontFamily: FONT_FAMILIES.mono,
                    fontSize: 22,
                    fontWeight: 700,
                    color: '#F8FAFC',
                    letterSpacing: '0.03em',
                  }}
                >
                  {overlay.footerNote ?? ''}
                </span>
                {overlay.footerBadge && (
                  <span
                    style={{
                      fontFamily: FONT_FAMILIES.mono,
                      fontSize: 22,
                      fontWeight: 800,
                      color: THEME.colors.heroAccent,
                    }}
                  >
                    {overlay.footerBadge}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 1. TOP SAFE-ZONE TOAST: SIGNAL / NETWORK DROP
  // ---------------------------------------------------------------------------
  if (overlay.type === 'glass_signal_toast') {
    const accent = ACCENT_MAP[overlay.accent];
    return (
      <div
        style={{
          position: 'absolute',
          top: THEME.safeZone.top + 8,
          left: THEME.safeZone.left,
          right: THEME.safeZone.right,
          display: 'flex',
          justifyContent: 'flex-start',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            ...baseCardStyle,
            borderRadius: 22,
            padding: '18px 26px',
            display: 'flex',
            alignItems: 'center',
            gap: 20,
            borderColor: `${accent}55`,
          }}
        >
          <svg width="38" height="32" viewBox="0 0 38 32" fill="none">
            {[0, 1, 2, 3].map((idx) => {
              const barH = 8 + idx * 7;
              const active = idx < overlay.bars;
              return (
                <rect
                  key={idx}
                  x={2 + idx * 9}
                  y={30 - barH}
                  width="6"
                  height={barH}
                  rx="2.5"
                  fill={active ? accent : 'rgba(255,255,255,0.18)'}
                />
              );
            })}
          </svg>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                style={{
                  fontFamily: FONT_FAMILIES.mono,
                  fontSize: 22,
                  fontWeight: 700,
                  color: accent,
                  letterSpacing: '0.04em',
                }}
              >
                {overlay.networkLabel}
              </span>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 99,
                  background: accent,
                  boxShadow: `0 0 14px ${accent}`,
                }}
              />
            </div>
            <span
              style={{
                fontSize: 26,
                fontWeight: 600,
                color: THEME.colors.textPrimary,
                letterSpacing: '-0.01em',
              }}
            >
              {overlay.statusText}
            </span>
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 2. BOTTOM SAFE-ZONE CARD: DETAK JANTUNG (BPM COUNTER + OPTIONAL REGRET BADGE)
  // ---------------------------------------------------------------------------
  if (overlay.type === 'glass_bpm_card') {
    const accent = ACCENT_MAP[overlay.accent];
    const countProgress = interpolate(
      framesIntoBeat,
      [4, Math.min(45, beatDurationFrames - 10)],
      [0, 1],
      {
        easing: THEME.easings.outQuart,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      },
    );
    const currentBpm = Math.round(
      overlay.fromBpm + (overlay.toBpm - overlay.fromBpm) * countProgress,
    );
    const pulseScale =
      1 + Math.pow(Math.max(0, Math.sin((framesIntoBeat / fps) * Math.PI * 2.35)), 4) * 0.14;

    return (
      <div
        style={{
          position: 'absolute',
          bottom: THEME.safeZone.bottom,
          left: THEME.safeZone.left,
          right: THEME.safeZone.right,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            ...baseCardStyle,
            padding: '26px 32px',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span
              style={{
                fontFamily: FONT_FAMILIES.mono,
                fontSize: 20,
                fontWeight: 700,
                letterSpacing: '0.12em',
                color: THEME.colors.textMuted,
              }}
            >
              {overlay.title}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {overlay.secondaryBadge && (
                <span
                  style={{
                    fontFamily: FONT_FAMILIES.mono,
                    fontSize: 20,
                    fontWeight: 800,
                    padding: '6px 14px',
                    borderRadius: 99,
                    background: THEME.colors.heroAccentSoft,
                    border: `1px solid ${accent}66`,
                    color: accent,
                  }}
                >
                  {overlay.secondaryBadge}
                </span>
              )}
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill={accent}
                style={{
                  transform: `scale(${pulseScale})`,
                  filter: `drop-shadow(0 0 14px ${accent}88)`,
                }}
              >
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
            <span
              style={{
                fontFamily: FONT_FAMILIES.mono,
                fontSize: 82,
                fontWeight: 700,
                lineHeight: 0.95,
                fontVariantNumeric: 'tabular-nums',
                color: accent,
                textShadow: `0 0 42px ${accent}55`,
              }}
            >
              {currentBpm}
            </span>
            <span
              style={{
                fontFamily: FONT_FAMILIES.display,
                fontSize: 30,
                fontWeight: 700,
                color: THEME.colors.textPrimary,
              }}
            >
              BPM
            </span>
          </div>

          <svg width="100%" height="40" viewBox="0 0 600 44" fill="none">
            <path
              d="M0 26 L120 26 L142 26 L154 6 L168 40 L182 14 L196 26 L340 26 L362 26 L374 4 L388 41 L402 12 L416 26 L600 26"
              stroke={accent}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="700"
              strokeDashoffset={Math.max(0, 700 - framesIntoBeat * 24)}
            />
          </svg>

          {overlay.subtitle && (
            <span
              style={{
                fontSize: 24,
                fontWeight: 600,
                color: THEME.colors.textMuted,
              }}
            >
              {overlay.subtitle}
            </span>
          )}
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 3. BOTTOM SAFE-ZONE CARD: EMBARRASSMENT / PANIC METER
  // ---------------------------------------------------------------------------
  if (overlay.type === 'glass_embarrassment_meter') {
    const pctProgress = interpolate(
      framesIntoBeat,
      [4, Math.min(36, beatDurationFrames - 10)],
      [0, 1],
      {
        easing: THEME.easings.outQuart,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      },
    );
    const currentPct = Math.round(
      overlay.fromPercent + (overlay.toPercent - overlay.fromPercent) * pctProgress,
    );

    return (
      <div
        style={{
          position: 'absolute',
          bottom: THEME.safeZone.bottom,
          left: THEME.safeZone.left,
          right: THEME.safeZone.right,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            ...baseCardStyle,
            padding: '26px 32px',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span
              style={{
                fontFamily: FONT_FAMILIES.mono,
                fontSize: 21,
                fontWeight: 700,
                letterSpacing: '0.1em',
                color: THEME.colors.textMuted,
              }}
            >
              {overlay.label}
            </span>
            <span
              style={{
                fontFamily: FONT_FAMILIES.mono,
                fontSize: 42,
                fontWeight: 700,
                fontVariantNumeric: 'tabular-nums',
                color: THEME.colors.heroAccent,
              }}
            >
              {currentPct}%
            </span>
          </div>

          <div
            style={{
              width: '100%',
              height: 20,
              borderRadius: 99,
              background: 'rgba(255,255,255,0.12)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${currentPct}%`,
                height: '100%',
                borderRadius: 99,
                background: THEME.colors.heroAccent,
                boxShadow: `0 0 28px ${THEME.colors.heroAccent}88`,
              }}
            />
          </div>

          {overlay.tag && (
            <span style={{ fontSize: 24, fontWeight: 600, color: THEME.colors.textPrimary }}>
              {overlay.tag}
            </span>
          )}
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 4. STAGGERED OVERTHINKING CHECKLIST CARD
  // ---------------------------------------------------------------------------
  if (overlay.type === 'glass_overthinking_card') {
    const isLight = overlay.theme === 'light';
    const isDanger = overlay.theme === 'danger';
    const cardBg = isDanger
      ? 'rgba(220, 38, 38, 0.96)'
      : isLight
        ? 'rgba(255, 253, 247, 0.96)'
        : baseCardStyle.background;
    const cardBorder = isDanger
      ? '2px solid #FCA5A5'
      : isLight
        ? '2px solid #0F172A'
        : baseCardStyle.border;
    const headerColor = isDanger
      ? '#FEF08A'
      : isLight
        ? '#DC2626'
        : THEME.colors.heroAccent;
    const lineColor = isDanger
      ? '#FFFFFF'
      : isLight
        ? '#0F172A'
        : THEME.colors.textPrimary;

    return (
      <div
        style={{
          position: 'absolute',
          top: THEME.safeZone.top,
          left: THEME.safeZone.left,
          right: THEME.safeZone.right + 44,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            ...baseCardStyle,
            background: cardBg,
            border: cardBorder,
            padding: isLight || isDanger ? '22px 30px' : '16px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: isLight || isDanger ? 10 : 6,
          }}
        >
          <span
            style={{
              fontFamily: FONT_FAMILIES.mono,
              fontSize: isLight || isDanger ? 26 : 20,
              fontWeight: 800,
              letterSpacing: '0.1em',
              color: headerColor,
            }}
          >
            {overlay.header}
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: isLight || isDanger ? 9 : 6 }}>
            {overlay.lines.map((line, idx) => {
              const lineEnter = spring({
                frame: Math.max(0, framesIntoBeat - idx * 5),
                fps,
                config: THEME.springs.snappy,
                durationInFrames: 12,
              });
              return (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 14,
                    opacity: lineEnter,
                    transform: `translateX(${interpolate(lineEnter, [0, 1], [-18, 0], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    })}px)`,
                  }}
                >
                  <span
                    style={{
                      width: isLight || isDanger ? 13 : 11,
                      height: isLight || isDanger ? 13 : 11,
                      borderRadius: 99,
                      background: isDanger
                        ? '#FFFFFF'
                        : isLight
                          ? idx === overlay.lines.length - 1
                            ? '#DC2626'
                            : '#0F172A'
                          : idx === overlay.lines.length - 1
                            ? THEME.colors.heroAccent
                            : THEME.colors.textMuted,
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      fontFamily: FONT_FAMILIES.display,
                      fontSize: isLight || isDanger ? 40 : 28,
                      fontWeight: isLight || isDanger ? 900 : 600,
                      lineHeight: isLight || isDanger ? 1.24 : 1.18,
                      color: lineColor,
                    }}
                  >
                    {line}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // 5. EDITORIAL ANCHOR PUNCHLINE CARD
  // ---------------------------------------------------------------------------
  if (overlay.type === 'glass_anchor_punchline') {
    const words = overlay.headline.split(' ');
    const isDanger = overlay.theme === 'danger';
    const isLight = overlay.theme === 'light';
    return (
      <div
        style={{
          position: 'absolute',
          top: THEME.safeZone.top + 8,
          left: THEME.safeZone.left,
          right: THEME.safeZone.right + 20,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            ...baseCardStyle,
            background: isDanger
              ? 'rgba(220, 38, 38, 0.96)'
              : isLight
                ? 'rgba(255, 253, 247, 0.96)'
                : baseCardStyle.background,
            border: isDanger
              ? '2.5px solid #FFFFFF'
              : isLight
                ? '2.5px solid #0F172A'
                : baseCardStyle.border,
            padding: '20px 30px',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          {overlay.kicker && (
            <span
              style={{
                fontFamily: FONT_FAMILIES.mono,
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: '0.12em',
                color: isDanger ? '#FEF08A' : isLight ? '#DC2626' : THEME.colors.textMuted,
              }}
            >
              {overlay.kicker}
            </span>
          )}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 12,
              fontFamily: FONT_FAMILIES.display,
              fontSize: 56,
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
            }}
          >
            {words.map((word, idx) => {
              const isHero =
                overlay.highlightWord &&
                word.toLowerCase().replace(/[^a-z0-9]/g, '') ===
                  overlay.highlightWord.toLowerCase().replace(/[^a-z0-9]/g, '');
              const wEnter = spring({
                frame: Math.max(0, framesIntoBeat - idx * 3),
                fps,
                config: THEME.springs.punch,
                durationInFrames: 14,
              });
              return (
                <span
                  key={idx}
                  style={{
                    color: isDanger
                      ? '#FFFFFF'
                      : isLight
                        ? isHero
                          ? '#DC2626'
                          : '#0F172A'
                        : isHero
                          ? THEME.colors.heroAccent
                          : THEME.colors.textPrimary,
                    textShadow: isHero && !isDanger && !isLight ? `0 0 36px ${THEME.colors.heroAccent}66` : 'none',
                    opacity: wEnter,
                    transform: `translateY(${interpolate(wEnter, [0, 1], [16, 0], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    })}px)`,
                  }}
                >
                  {word}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return null;
};
