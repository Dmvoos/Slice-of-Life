import { Easing } from 'remotion';

export const THEME = {
  video: {
    width: 1080,
    height: 1920,
    fps: 30,
  },
  // 9:16 Strict Safe Zones (top 14% y<270px reserved; lower-third subtitle bottom: 500px -> +4.4% higher to clear TikTok/Shorts descriptions & usernames while staying below chin & table props)
  safeZone: {
    top: 272,
    bottom: 400,
    subtitleBottom: 500,
    left: 72,
    right: 120,
    contentTop: 272,
    contentBottom: 1420,
    contentWidth: 888,
  },
  // Palette: Tactile Miniature Diorama Matte + Clean Glass Editorial
  // 60% muted warm neutrals, 30% slate surfaces, 10% single coral/red hero accent
  colors: {
    // 3D Diorama world
    wallCream: '#E8E1D5',
    wallLower: '#D5CBB9',
    floorTileA: '#CFC7BA',
    floorTileB: '#C3BBAE',
    counterSlate: '#3A4350',
    counterTop: '#EDE8DF',
    shelfWood: '#B59B7D',
    shelfMetal: '#525C68',
    minimarketStripeA: '#D95B43',
    minimarketStripeB: '#E7B448',
    minimarketStripeC: '#3B6F8C',
    fridgeFrame: '#D8DEE6',
    fridgeGlass: '#A9C8D9',
    // Characters (Vinyl Toy Matte)
    skinWarm: '#F0C8A8',
    skinTan: '#DDA882',
    skinLight: '#F4D5BC',
    hairDark: '#26252B',
    hairBrown: '#4E3B31',
    heroHoodie: '#446B7D', // Muted teal-slate hero sweater
    heroPants: '#2B303A',
    kasirVest: '#C94D3B', // Minimarket vest
    kasirShirt: '#F2EFEA',
    figuranHoodie: '#6B6570',
    figuranShirt: '#7D8B74',
    figuranIbu: '#8C5B6E',
    // Editorial Glass UI (60/30/10 strict)
    glassBg: 'rgba(15, 18, 24, 0.80)',
    glassBgWarm: 'rgba(24, 21, 20, 0.80)',
    glassBorder: 'rgba(255, 255, 255, 0.18)',
    glassInnerHighlight: 'rgba(255, 255, 255, 0.08)',
    textPrimary: '#F7F5F0',
    textMuted: 'rgba(247, 245, 240, 0.74)',
    // Single hero accent (danger/panic/emphasis)
    heroAccent: '#FF5447',
    heroAccentSoft: 'rgba(255, 84, 71, 0.22)',
    accentWarn: '#F2B84B',
    accentCalm: '#34D399',
    phoneGlow: '#96CEFF',
    // Backdrop gradients for 4-stage lighting moods
    bgNormalTop: '#2A303B',
    bgNormalBottom: '#191D25',
    bgPressureTop: '#1E2532',
    bgPressureBottom: '#11151E',
    bgSpotlightTop: '#0B0E15',
    bgSpotlightBottom: '#05070B',
    bgPanicTop: '#1E0B0E',
    bgPanicBottom: '#0A0608',
    bgAwkwardTop: '#1B2028',
    bgAwkwardBottom: '#101318',
    bgOutdoorGlowTop: '#364963',
    bgOutdoorGlowBottom: '#1B2433',
  },
  fonts: {
    display: '"Space Grotesk", sans-serif',
    body: '"Plus Jakarta Sans", sans-serif',
    mono: '"JetBrains Mono", monospace',
  },
  springs: {
    snappy: { damping: 16, stiffness: 220, mass: 0.7 },
    glassEnter: { damping: 18, stiffness: 170, mass: 0.85 },
    punch: { damping: 12, stiffness: 280, mass: 0.6 },
    gentle: { damping: 22, stiffness: 110, mass: 1.0 },
  },
  easings: {
    outCubic: Easing.out(Easing.cubic),
    inOutCubic: Easing.inOut(Easing.cubic),
    outQuart: Easing.out(Easing.poly(4)),
    inCubic: Easing.in(Easing.cubic),
  },
} as const;
