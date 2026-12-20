import { GarmentSilhouette, LayerTransform } from '../types/store';

export type DesignCategory = 'Mythology & Yakuza' | 'Biker & Skull' | 'Streetwear';

export interface ClothingDesignCollection {
  id: string;
  name: string;
  shortLabel: string;
  japaneseTitle: string;
  category: DesignCategory;
  primaryBrand: 'hellbound' | 'draken';
  tagline: string;
  description: string;
  editionNote: string;
  defaultBackgroundId: string;
  recommendedBackgroundIds: string[];
  recommendedSilhouette: GarmentSilhouette;
  defaultColorName: string;
  cardAccentHex: string;
  frontTransform: LayerTransform;
  backTransform: LayerTransform;
  chestTransform: LayerTransform;
  sleeveTransform: LayerTransform;
  getArtworks: (isLightGarment: boolean) => {
    frontUrl: string;
    backUrl: string;
    chestUrl: string;
    sleeveUrl: string;
  };
}

export const LIGHT_GARMENT_COLORS = new Set(['White', 'Cream', 'Beige', 'Grey']);

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

function buildDragonArtworks(isLightGarment: boolean) {
  const ink = isLightGarment ? '#141210' : '#f3ebd7';
  const gold = isLightGarment ? '#9a6b16' : '#d4af37';
  const crimson = '#b91c1c';
  const sub = isLightGarment ? '#44403c' : '#a8a29e';

  const chestSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260">
    <circle cx="130" cy="130" r="96" fill="none" stroke="${gold}" stroke-width="5"/>
    <circle cx="130" cy="130" r="84" fill="none" stroke="${crimson}" stroke-width="2" stroke-dasharray="6 4"/>
    <path d="M88 158 C78 122 102 82 142 74 C162 70 182 82 184 98 C164 92 146 102 142 118 C164 114 182 128 176 150 C168 176 130 186 102 172 Z" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M108 118 C116 98 144 92 162 104 M112 142 C128 134 148 138 158 150" fill="none" stroke="${gold}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="152" cy="88" r="5" fill="${crimson}"/>
    <text x="130" y="212" text-anchor="middle" font-family="serif" font-size="18" font-weight="700" letter-spacing="4" fill="${gold}">龍 · DRAKEN</text>
  </svg>`;

  const frontSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 500">
    <circle cx="210" cy="190" r="118" fill="${crimson}" fill-opacity="0.88"/>
    <circle cx="210" cy="190" r="134" fill="none" stroke="${gold}" stroke-width="3" stroke-dasharray="10 6"/>
    <path d="M98 286 C86 226 112 146 174 116 C222 92 288 106 306 152 C272 138 232 148 214 176 C248 168 296 186 292 232 C288 282 224 316 164 294 C138 284 126 254 144 232 C164 208 212 222 214 252" fill="none" stroke="${ink}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M138 258 C126 206 146 156 188 136 C224 118 266 130 278 156" fill="none" stroke="${gold}" stroke-width="5" stroke-linecap="round"/>
    <path d="M294 122 L322 98 M282 112 L298 84 M124 304 L98 326 M140 314 L126 342" stroke="${gold}" stroke-width="5" stroke-linecap="round"/>
    <path d="M84 352 Q145 332 210 352 T336 352" fill="none" stroke="${sub}" stroke-width="4" stroke-linecap="round"/>
    <path d="M104 374 Q158 358 210 374 T316 374" fill="none" stroke="${gold}" stroke-width="3" stroke-linecap="round"/>
    <text x="210" y="422" text-anchor="middle" font-family="serif" font-size="34" font-weight="700" letter-spacing="8" fill="${ink}">CELESTIAL RYU</text>
    <text x="210" y="454" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="600" letter-spacing="6" fill="${gold}">ANCIENT DRAGON SCROLL · 龍神</text>
  </svg>`;

  const backSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 520">
    <rect x="38" y="28" width="344" height="464" fill="none" stroke="${gold}" stroke-width="3"/>
    <rect x="48" y="38" width="324" height="444" fill="none" stroke="${crimson}" stroke-width="1.5"/>
    <circle cx="210" cy="204" r="120" fill="${crimson}" fill-opacity="0.86"/>
    <path d="M96 322 C66 244 106 148 184 110 C252 78 328 112 332 178 C334 228 282 256 238 236 C288 260 324 316 284 368 C242 422 146 408 114 354" fill="none" stroke="${ink}" stroke-width="16" stroke-linecap="round"/>
    <path d="M118 308 C96 240 132 162 192 132 C242 108 294 134 298 176" fill="none" stroke="${gold}" stroke-width="5" stroke-linecap="round"/>
    <path d="M196 154 L236 140 L214 176 Z" fill="${gold}"/>
    <circle cx="238" cy="144" r="6" fill="${ink}"/>
    <text x="210" y="80" text-anchor="middle" font-family="serif" font-size="22" letter-spacing="10" fill="${gold}">DRAKEN · 龍</text>
    <text x="210" y="446" text-anchor="middle" font-family="serif" font-size="30" font-weight="700" letter-spacing="7" fill="${ink}">DRAGON ARCHIVE</text>
    <text x="210" y="472" text-anchor="middle" font-family="sans-serif" font-size="13" letter-spacing="5" fill="${gold}">SERIES I · KYOTO SCROLL</text>
  </svg>`;

  const sleeveSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 280">
    <text x="90" y="64" text-anchor="middle" font-family="serif" font-size="38" font-weight="700" fill="${gold}">龍</text>
    <text x="90" y="114" text-anchor="middle" font-family="serif" font-size="34" font-weight="700" fill="${ink}">神</text>
    <line x1="56" y1="142" x2="124" y2="142" stroke="${crimson}" stroke-width="4"/>
    <text x="90" y="182" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="700" letter-spacing="4" fill="${ink}">DRAKEN</text>
    <text x="90" y="210" text-anchor="middle" font-family="sans-serif" font-size="12" letter-spacing="3" fill="${gold}">NO. 01</text>
  </svg>`;

  return {
    frontUrl: svgToDataUrl(frontSvg),
    backUrl: svgToDataUrl(backSvg),
    chestUrl: svgToDataUrl(chestSvg),
    sleeveUrl: svgToDataUrl(sleeveSvg),
  };
}

function buildTigerArtworks(isLightGarment: boolean) {
  const ink = isLightGarment ? '#161412' : '#f5efe0';
  const amber = isLightGarment ? '#b45309' : '#e0a938';
  const crimson = '#b91c1c';

  const chestSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260">
    <polygon points="130,30 220,82 220,178 130,230 40,178 40,82" fill="none" stroke="${amber}" stroke-width="5"/>
    <path d="M78 110 L102 82 L130 96 L158 82 L182 110 L170 164 L130 190 L90 164 Z" fill="none" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/>
    <path d="M92 122 L114 128 M168 122 L146 128 M130 96 V136 M106 150 L130 162 L154 150" stroke="${amber}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="106" cy="126" r="4" fill="${crimson}"/>
    <circle cx="154" cy="126" r="4" fill="${crimson}"/>
  </svg>`;

  const frontSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 500">
    <polygon points="210,48 346,246 210,368 74,246" fill="none" stroke="${amber}" stroke-width="3"/>
    <circle cx="210" cy="206" r="110" fill="none" stroke="${crimson}" stroke-width="4" stroke-dasharray="14 6"/>
    <path d="M116 146 L142 98 L178 124 L210 112 L242 124 L278 98 L304 146 L292 248 L252 308 L210 326 L168 308 L128 248 Z" fill="none" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>
    <path d="M142 162 L176 176 M278 162 L244 176 M148 202 L180 202 M272 202 L240 202 M210 114 V166 M186 132 L198 158 M234 132 L222 158" stroke="${amber}" stroke-width="6" stroke-linecap="round"/>
    <polygon points="164,186 192,196 168,204" fill="${crimson}"/>
    <polygon points="256,186 228,196 252,204" fill="${crimson}"/>
    <path d="M174 260 L194 244 L210 256 L226 244 L246 260 L236 286 L184 286 Z" fill="none" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M186 260 L192 278 M234 260 L228 278" stroke="${amber}" stroke-width="4"/>
    <text x="210" y="418" text-anchor="middle" font-family="serif" font-size="36" font-weight="700" letter-spacing="8" fill="${ink}">BYAKKO TIGER</text>
    <text x="210" y="450" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="600" letter-spacing="6" fill="${amber}">GUARDIAN OF THE WEST · 白虎</text>
  </svg>`;

  const backSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 520">
    <line x1="60" y1="52" x2="360" y2="52" stroke="${amber}" stroke-width="3"/>
    <line x1="60" y1="472" x2="360" y2="472" stroke="${amber}" stroke-width="3"/>
    <circle cx="210" cy="240" r="138" fill="${crimson}" fill-opacity="0.82"/>
    <path d="M108 176 L138 118 L182 146 L210 132 L238 146 L282 118 L312 176 L296 282 L254 344 L210 364 L166 344 L124 282 Z" fill="none" stroke="${ink}" stroke-width="12" stroke-linejoin="round"/>
    <path d="M138 192 L176 206 M282 192 L244 206 M210 134 V196 M142 238 L178 238 M278 238 L242 238" stroke="${amber}" stroke-width="6" stroke-linecap="round"/>
    <text x="210" y="88" text-anchor="middle" font-family="serif" font-size="24" letter-spacing="8" fill="${ink}">WHITE TIGER CLAN</text>
    <text x="210" y="438" text-anchor="middle" font-family="serif" font-size="30" font-weight="700" letter-spacing="7" fill="${ink}">BYAKKO · 白虎</text>
  </svg>`;

  const sleeveSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 280">
    <text x="90" y="72" text-anchor="middle" font-family="serif" font-size="38" font-weight="700" fill="${amber}">白</text>
    <text x="90" y="124" text-anchor="middle" font-family="serif" font-size="38" font-weight="700" fill="${ink}">虎</text>
    <path d="M52 152 L128 164 M52 174 L128 186" stroke="${crimson}" stroke-width="5" stroke-linecap="round"/>
    <text x="90" y="220" text-anchor="middle" font-family="sans-serif" font-size="14" letter-spacing="4" fill="${amber}">WEST GATE</text>
  </svg>`;

  return {
    frontUrl: svgToDataUrl(frontSvg),
    backUrl: svgToDataUrl(backSvg),
    chestUrl: svgToDataUrl(chestSvg),
    sleeveUrl: svgToDataUrl(sleeveSvg),
  };
}

function buildYakuzaArtworks(isLightGarment: boolean) {
  const ink = isLightGarment ? '#141414' : '#f4f0e6';
  const gold = isLightGarment ? '#9a6b16' : '#c9a24d';
  const crimson = '#be123c';

  const chestSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260">
    <circle cx="130" cy="130" r="88" fill="none" stroke="${crimson}" stroke-width="6"/>
    <circle cx="130" cy="130" r="72" fill="none" stroke="${gold}" stroke-width="2.5"/>
    <polygon points="130,68 184,130 130,192 76,130" fill="none" stroke="${ink}" stroke-width="6"/>
    <text x="130" y="141" text-anchor="middle" font-family="serif" font-size="36" font-weight="700" fill="${ink}">極</text>
  </svg>`;

  const frontSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 500">
    <rect x="44" y="42" width="332" height="416" fill="none" stroke="${gold}" stroke-width="2.5"/>
    <circle cx="210" cy="206" r="102" fill="${crimson}" fill-opacity="0.88"/>
    <!-- Hannya / Oni Mask -->
    <path d="M138 150 C134 114 150 96 164 82 C164 112 178 134 196 138 L224 138 C242 134 256 112 256 82 C270 96 286 114 282 150 L294 216 L262 288 L210 314 L158 288 L126 216 Z" fill="none" stroke="${ink}" stroke-width="10" stroke-linejoin="round"/>
    <path d="M158 184 L190 198 M262 184 L230 198 M174 246 Q210 226 246 246 M174 246 Q210 278 246 246" fill="none" stroke="${gold}" stroke-width="5" stroke-linecap="round"/>
    <path d="M180 246 L186 266 M240 246 L234 266" stroke="${ink}" stroke-width="5"/>
    <!-- Vertical Kanji Seal -->
    <rect x="294" y="90" width="44" height="148" fill="${crimson}" stroke="${gold}" stroke-width="2"/>
    <text x="316" y="130" text-anchor="middle" font-family="serif" font-size="24" font-weight="700" fill="#faf8f4">刺</text>
    <text x="316" y="168" text-anchor="middle" font-family="serif" font-size="24" font-weight="700" fill="#faf8f4">青</text>
    <text x="316" y="206" text-anchor="middle" font-family="serif" font-size="24" font-weight="700" fill="#faf8f4">道</text>
    <text x="210" y="388" text-anchor="middle" font-family="serif" font-size="34" font-weight="700" letter-spacing="8" fill="${ink}">IREZUMI SYNDICATE</text>
    <text x="210" y="422" text-anchor="middle" font-family="sans-serif" font-size="13" letter-spacing="5" fill="${gold}">TOKYO UNDERGROUND · YAKUZA ARCHIVE</text>
  </svg>`;

  const backSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 520">
    <circle cx="210" cy="212" r="136" fill="none" stroke="${gold}" stroke-width="3" stroke-dasharray="8 5"/>
    <circle cx="210" cy="212" r="108" fill="${crimson}" fill-opacity="0.82"/>
    <path d="M132 146 C126 102 150 76 164 62 C164 98 180 124 210 124 C240 124 256 98 256 62 C270 76 294 102 288 146 L304 228 L266 312 L210 340 L154 312 L116 228 Z" fill="none" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>
    <path d="M156 184 L194 202 M264 184 L226 202 M168 262 Q210 236 252 262 Q210 300 168 262" fill="none" stroke="${gold}" stroke-width="5"/>
    <text x="210" y="420" text-anchor="middle" font-family="serif" font-size="36" font-weight="700" letter-spacing="8" fill="${ink}">HANNYA CREST</text>
    <text x="210" y="454" text-anchor="middle" font-family="sans-serif" font-size="14" letter-spacing="6" fill="${gold}">SHIBUYA · KABUKICHO · 仁義</text>
  </svg>`;

  const sleeveSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 280">
    <rect x="52" y="34" width="76" height="196" fill="none" stroke="${crimson}" stroke-width="4"/>
    <text x="90" y="84" text-anchor="middle" font-family="serif" font-size="34" font-weight="700" fill="${ink}">仁</text>
    <text x="90" y="138" text-anchor="middle" font-family="serif" font-size="34" font-weight="700" fill="${gold}">義</text>
    <text x="90" y="192" text-anchor="middle" font-family="serif" font-size="34" font-weight="700" fill="${ink}">道</text>
  </svg>`;

  return {
    frontUrl: svgToDataUrl(frontSvg),
    backUrl: svgToDataUrl(backSvg),
    chestUrl: svgToDataUrl(chestSvg),
    sleeveUrl: svgToDataUrl(sleeveSvg),
  };
}

function buildHellboundArtworks(isLightGarment: boolean) {
  const ink = isLightGarment ? '#121215' : '#fafafa';
  const red = '#dc2626';
  const steel = isLightGarment ? '#52525b' : '#a1a1aa';

  const chestSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260">
    <path d="M40 94 L130 48 L220 94 L196 184 L130 222 L64 184 Z" fill="none" stroke="${red}" stroke-width="6"/>
    <text x="130" y="132" text-anchor="middle" font-family="sans-serif" font-size="34" font-weight="900" letter-spacing="3" fill="${ink}">HB</text>
    <text x="130" y="166" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" letter-spacing="4" fill="${red}">MC · 66</text>
  </svg>`;

  const frontSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 500">
    <path d="M52 138 Q210 74 368 138" fill="none" stroke="${red}" stroke-width="6"/>
    <text x="210" y="122" text-anchor="middle" font-family="Impact, sans-serif" font-size="44" font-weight="900" letter-spacing="6" fill="${ink}">HELL BOUND</text>
    <!-- V-Twin Piston Wings Emblem -->
    <path d="M62 204 L148 188 L178 214 L106 232 Z M358 204 L272 188 L242 214 L314 232 Z" fill="none" stroke="${steel}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M74 242 L152 232 L172 254 L112 266 Z M346 242 L268 232 L248 254 L308 266 Z" fill="none" stroke="${red}" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="210" cy="236" r="56" fill="none" stroke="${ink}" stroke-width="7"/>
    <path d="M186 206 L234 266 M234 206 L186 266" stroke="${red}" stroke-width="8" stroke-linecap="round"/>
    <rect x="172" y="216" width="76" height="40" fill="none" stroke="${steel}" stroke-width="4"/>
    <text x="210" y="346" text-anchor="middle" font-family="Impact, sans-serif" font-size="30" letter-spacing="8" fill="${red}">BORN TO RIDE</text>
    <text x="210" y="384" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="700" letter-spacing="5" fill="${ink}">BUILT TO REBEL · KTM GARAGE</text>
    <line x1="92" y1="408" x2="328" y2="408" stroke="${steel}" stroke-width="3"/>
  </svg>`;

  const backSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 520">
    <text x="210" y="102" text-anchor="middle" font-family="Impact, sans-serif" font-size="50" font-weight="900" letter-spacing="6" fill="${ink}">HELL BOUND</text>
    <text x="210" y="136" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="700" letter-spacing="8" fill="${red}">MOTORCYCLE DIVISION</text>
    <polygon points="210,160 326,214 294,352 210,398 126,352 94,214" fill="none" stroke="${red}" stroke-width="6"/>
    <polygon points="210,178 308,224 282,340 210,378 138,340 112,224" fill="none" stroke="${ink}" stroke-width="3"/>
    <path d="M156 230 L264 230 L210 330 Z" fill="none" stroke="${steel}" stroke-width="6"/>
    <circle cx="210" cy="264" r="24" fill="${red}"/>
    <text x="210" y="446" text-anchor="middle" font-family="Impact, sans-serif" font-size="32" letter-spacing="7" fill="${ink}">OPEN ROADS ONLY</text>
    <text x="210" y="476" text-anchor="middle" font-family="sans-serif" font-size="13" letter-spacing="5" fill="${steel}">JHAMSikhel CHAPTER · NEPAL</text>
  </svg>`;

  const sleeveSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 280">
    <text x="90" y="106" text-anchor="middle" font-family="Impact, sans-serif" font-size="40" letter-spacing="4" fill="${red}">66</text>
    <line x1="48" y1="126" x2="132" y2="126" stroke="${ink}" stroke-width="4"/>
    <text x="90" y="164" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="800" letter-spacing="3" fill="${ink}">HELL</text>
    <text x="90" y="188" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="800" letter-spacing="3" fill="${red}">BOUND</text>
  </svg>`;

  return {
    frontUrl: svgToDataUrl(frontSvg),
    backUrl: svgToDataUrl(backSvg),
    chestUrl: svgToDataUrl(chestSvg),
    sleeveUrl: svgToDataUrl(sleeveSvg),
  };
}

function buildSkullArtworks(isLightGarment: boolean) {
  const ink = isLightGarment ? '#111114' : '#f4f4f5';
  const red = '#b91c1c';
  const chrome = isLightGarment ? '#52525b' : '#cbd5e1';

  const chestSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260">
    <path d="M84 116 C84 74 176 74 176 116 C176 144 162 154 156 168 L156 190 L104 190 L104 168 C98 154 84 144 84 116 Z" fill="none" stroke="${ink}" stroke-width="7"/>
    <circle cx="110" cy="126" r="12" fill="${red}"/>
    <circle cx="150" cy="126" r="12" fill="${red}"/>
    <polygon points="130,142 122,158 138,158" fill="${chrome}"/>
    <path d="M116 174 V190 M130 174 V190 M144 174 V190" stroke="${ink}" stroke-width="4"/>
  </svg>`;

  const frontSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 500">
    <!-- Crossed Wrenches -->
    <line x1="88" y1="318" x2="332" y2="112" stroke="${chrome}" stroke-width="10" stroke-linecap="round"/>
    <line x1="332" y1="318" x2="88" y2="112" stroke="${chrome}" stroke-width="10" stroke-linecap="round"/>
    <circle cx="210" cy="206" r="112" fill="none" stroke="${red}" stroke-width="4"/>
    <!-- Detailed Mechanical Skull -->
    <path d="M138 186 C138 112 282 112 282 186 C282 224 260 244 252 266 L252 308 L168 308 L168 266 C160 244 138 224 138 186 Z" fill="none" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>
    <circle cx="176" cy="196" r="19" fill="${red}"/>
    <circle cx="244" cy="196" r="19" fill="${red}"/>
    <circle cx="176" cy="196" r="7" fill="${ink}"/>
    <circle cx="244" cy="196" r="7" fill="${ink}"/>
    <polygon points="210,218 198,244 222,244" fill="${chrome}"/>
    <path d="M182 280 V308 M196 280 V308 M210 280 V308 M224 280 V308 M238 280 V308" stroke="${ink}" stroke-width="5"/>
    <text x="210" y="384" text-anchor="middle" font-family="Impact, sans-serif" font-size="38" letter-spacing="8" fill="${ink}">IRON SKULL</text>
    <text x="210" y="418" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" letter-spacing="6" fill="${red}">OUTLAW GARAGE · NO MERCY</text>
  </svg>`;

  const backSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 520">
    <circle cx="210" cy="222" r="138" fill="none" stroke="${chrome}" stroke-width="3" stroke-dasharray="12 6"/>
    <path d="M126 196 C126 106 294 106 294 196 C294 242 268 266 258 292 L258 340 L162 340 L162 292 C152 266 126 242 126 196 Z" fill="none" stroke="${ink}" stroke-width="12"/>
    <circle cx="172" cy="208" r="22" fill="${red}"/>
    <circle cx="248" cy="208" r="22" fill="${red}"/>
    <polygon points="210,236 196,266 224,266" fill="${chrome}"/>
    <path d="M178 308 V340 M194 308 V340 M210 308 V340 M226 308 V340 M242 308 V340" stroke="${ink}" stroke-width="5"/>
    <text x="210" y="420" text-anchor="middle" font-family="Impact, sans-serif" font-size="34" letter-spacing="8" fill="${ink}">DEAD MAN'S THROTTLE</text>
    <text x="210" y="452" text-anchor="middle" font-family="sans-serif" font-size="13" letter-spacing="5" fill="${red}">HEAVY METAL · 480 GSM SERIES</text>
  </svg>`;

  const sleeveSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 280">
    <circle cx="90" cy="116" r="42" fill="none" stroke="${red}" stroke-width="4"/>
    <path d="M68 108 C68 84 112 84 112 108 L106 138 L74 138 Z" fill="none" stroke="${ink}" stroke-width="5"/>
    <circle cx="80" cy="112" r="5" fill="${red}"/>
    <circle cx="100" cy="112" r="5" fill="${red}"/>
    <text x="90" y="192" text-anchor="middle" font-family="Impact, sans-serif" font-size="22" letter-spacing="4" fill="${ink}">SKULL MC</text>
  </svg>`;

  return {
    frontUrl: svgToDataUrl(frontSvg),
    backUrl: svgToDataUrl(backSvg),
    chestUrl: svgToDataUrl(chestSvg),
    sleeveUrl: svgToDataUrl(sleeveSvg),
  };
}

function buildSamuraiArtworks(isLightGarment: boolean) {
  const ink = isLightGarment ? '#141210' : '#f3ebd7';
  const gold = isLightGarment ? '#9a6b16' : '#c9a24d';
  const crimson = '#991b1b';

  const chestSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260">
    <circle cx="130" cy="130" r="82" fill="${crimson}" fill-opacity="0.88"/>
    <path d="M68 82 L130 118 L192 82" fill="none" stroke="${gold}" stroke-width="8" stroke-linecap="round"/>
    <path d="M84 146 Q130 104 176 146 L168 184 L92 184 Z" fill="none" stroke="${ink}" stroke-width="6"/>
    <text x="130" y="218" text-anchor="middle" font-family="serif" font-size="18" font-weight="700" letter-spacing="4" fill="${gold}">侍 · RONIN</text>
  </svg>`;

  const frontSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 500">
    <circle cx="210" cy="196" r="118" fill="${crimson}" fill-opacity="0.88"/>
    <!-- Crossed Katana -->
    <line x1="74" y1="334" x2="346" y2="86" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>
    <line x1="346" y1="334" x2="74" y2="86" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>
    <!-- Kabuto Crest -->
    <path d="M128 118 L210 164 L292 118" fill="none" stroke="${gold}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M138 192 C142 138 278 138 282 192 L308 232 L274 246 L256 276 L164 276 L146 246 L112 232 Z" fill="none" stroke="${ink}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M168 206 L252 206 M174 232 L246 232 M210 156 V276" stroke="${gold}" stroke-width="4"/>
    <text x="210" y="388" text-anchor="middle" font-family="serif" font-size="36" font-weight="700" letter-spacing="8" fill="${ink}">BUSHIDO BLADE</text>
    <text x="210" y="422" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="600" letter-spacing="6" fill="${gold}">HONOR OF THE RONIN · 武士道</text>
  </svg>`;

  const backSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 520">
    <rect x="44" y="36" width="332" height="448" fill="none" stroke="${gold}" stroke-width="2.5"/>
    <circle cx="210" cy="212" r="126" fill="${crimson}" fill-opacity="0.85"/>
    <line x1="74" y1="346" x2="346" y2="90" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <line x1="346" y1="346" x2="74" y2="90" stroke="${ink}" stroke-width="8" stroke-linecap="round"/>
    <path d="M126 122 L210 172 L294 122" fill="none" stroke="${gold}" stroke-width="12" stroke-linecap="round"/>
    <path d="M136 200 C142 142 278 142 284 200 L306 242 L258 294 L162 294 L114 242 Z" fill="none" stroke="${ink}" stroke-width="10"/>
    <text x="210" y="422" text-anchor="middle" font-family="serif" font-size="32" font-weight="700" letter-spacing="8" fill="${ink}">SAMURAI ORDER</text>
    <text x="210" y="454" text-anchor="middle" font-family="sans-serif" font-size="13" letter-spacing="6" fill="${gold}">SEVEN VIRTUES · 侍</text>
  </svg>`;

  const sleeveSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 280">
    <text x="90" y="84" text-anchor="middle" font-family="serif" font-size="40" font-weight="700" fill="${ink}">武</text>
    <text x="90" y="138" text-anchor="middle" font-family="serif" font-size="40" font-weight="700" fill="${gold}">士</text>
    <text x="90" y="192" text-anchor="middle" font-family="serif" font-size="40" font-weight="700" fill="${crimson}">道</text>
  </svg>`;

  return {
    frontUrl: svgToDataUrl(frontSvg),
    backUrl: svgToDataUrl(backSvg),
    chestUrl: svgToDataUrl(chestSvg),
    sleeveUrl: svgToDataUrl(sleeveSvg),
  };
}

function buildStreetwearArtworks(isLightGarment: boolean) {
  const ink = isLightGarment ? '#111113' : '#f4f4f5';
  const accent = '#ef4444';
  const muted = isLightGarment ? '#52525b' : '#a1a1aa';

  const chestSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260">
    <rect x="34" y="82" width="192" height="96" fill="none" stroke="${ink}" stroke-width="6"/>
    <rect x="44" y="92" width="172" height="24" fill="${accent}"/>
    <text x="130" y="109" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="800" letter-spacing="4" fill="#ffffff">DIV // 07</text>
    <text x="130" y="156" text-anchor="middle" font-family="sans-serif" font-size="24" font-weight="900" letter-spacing="4" fill="${ink}">COLLECTIVE</text>
  </svg>`;

  const frontSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 500">
    <rect x="42" y="82" width="336" height="320" fill="none" stroke="${ink}" stroke-width="5"/>
    <line x1="42" y1="146" x2="378" y2="146" stroke="${ink}" stroke-width="3"/>
    <line x1="42" y1="336" x2="378" y2="336" stroke="${ink}" stroke-width="3"/>
    <text x="64" y="124" font-family="monospace" font-size="18" font-weight="700" letter-spacing="3" fill="${accent}">27.7172° N · 85.3240° E</text>
    <text x="210" y="216" text-anchor="middle" font-family="sans-serif" font-size="50" font-weight="900" letter-spacing="4" fill="${ink}">HEAVY</text>
    <text x="210" y="272" text-anchor="middle" font-family="sans-serif" font-size="50" font-weight="900" letter-spacing="4" fill="${accent}">SYSTEM</text>
    <text x="210" y="314" text-anchor="middle" font-family="monospace" font-size="16" font-weight="700" letter-spacing="6" fill="${muted}">URBAN ARCHITECTURE DROP</text>
    <rect x="64" y="354" width="12" height="32" fill="${ink}"/>
    <rect x="82" y="354" width="6" height="32" fill="${ink}"/>
    <rect x="94" y="354" width="16" height="32" fill="${accent}"/>
    <rect x="116" y="354" width="6" height="32" fill="${ink}"/>
    <rect x="128" y="354" width="10" height="32" fill="${ink}"/>
    <text x="356" y="378" text-anchor="end" font-family="monospace" font-size="16" font-weight="700" fill="${ink}">BATCH 026 / KTM</text>
  </svg>`;

  const backSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 520">
    <text x="210" y="106" text-anchor="middle" font-family="sans-serif" font-size="48" font-weight="900" letter-spacing="6" fill="${ink}">CONCRETE</text>
    <text x="210" y="158" text-anchor="middle" font-family="sans-serif" font-size="48" font-weight="900" letter-spacing="6" fill="${accent}">COLLECTIVE</text>
    <rect x="52" y="188" width="316" height="196" fill="none" stroke="${ink}" stroke-width="4"/>
    <line x1="210" y1="188" x2="210" y2="384" stroke="${muted}" stroke-width="2" stroke-dasharray="6 4"/>
    <line x1="52" y1="286" x2="368" y2="286" stroke="${muted}" stroke-width="2" stroke-dasharray="6 4"/>
    <circle cx="210" cy="286" r="56" fill="none" stroke="${accent}" stroke-width="6"/>
    <line x1="140" y1="286" x2="280" y2="286" stroke="${ink}" stroke-width="4"/>
    <line x1="210" y1="216" x2="210" y2="356" stroke="${ink}" stroke-width="4"/>
    <text x="210" y="438" text-anchor="middle" font-family="monospace" font-size="16" font-weight="700" letter-spacing="5" fill="${ink}">SMALL-BATCH STREETWEAR ARCHIVE</text>
    <text x="210" y="468" text-anchor="middle" font-family="monospace" font-size="13" letter-spacing="4" fill="${muted}">ENGINEERED FOR DAY &amp; NIGHT</text>
  </svg>`;

  const sleeveSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 280">
    <rect x="44" y="46" width="92" height="184" fill="none" stroke="${ink}" stroke-width="4"/>
    <rect x="44" y="46" width="92" height="40" fill="${accent}"/>
    <text x="90" y="72" text-anchor="middle" font-family="monospace" font-size="16" font-weight="800" fill="#ffffff">DIV-07</text>
    <text x="90" y="138" text-anchor="middle" font-family="monospace" font-size="18" font-weight="800" fill="${ink}">URBAN</text>
    <text x="90" y="172" text-anchor="middle" font-family="monospace" font-size="18" font-weight="800" fill="${accent}">UNIT</text>
  </svg>`;

  return {
    frontUrl: svgToDataUrl(frontSvg),
    backUrl: svgToDataUrl(backSvg),
    chestUrl: svgToDataUrl(chestSvg),
    sleeveUrl: svgToDataUrl(sleeveSvg),
  };
}

export const DESIGN_COLLECTIONS: ClothingDesignCollection[] = [
  {
    id: 'dragon-design',
    name: 'Dragon Design',
    shortLabel: 'Dragon',
    japaneseTitle: '龍神 · CELESTIAL RYU',
    category: 'Mythology & Yakuza',
    primaryBrand: 'draken',
    tagline: 'Ascending Dragon Scroll & Crimson Sun Seal',
    description:
      'Ancient coiling dragon artwork framed with gold cloud lines and scarlet sun geometry. Switch instantly across T-shirts, Hoodies, Cropped Hoodies, Sweatshirts, Long Sleeves, and Polos.',
    editionNote: 'Discharge & metallic gold ink · Pre-shrunk combed cotton & loopback terry',
    defaultBackgroundId: 'dr-dragon-temple',
    recommendedBackgroundIds: [
      'dr-dragon-temple',
      'dr-wooden-interior',
      'dr-japanese-street',
      'dr-luxury-editorial',
    ],
    recommendedSilhouette: 'hoodie',
    defaultColorName: 'Black',
    cardAccentHex: '#c9a24d',
    frontTransform: { x: 0, y: -2, scale: 0.78, rotation: 0, opacity: 0.96 },
    backTransform: { x: 0, y: -4, scale: 0.84, rotation: 0, opacity: 0.96 },
    chestTransform: { x: 18, y: -18, scale: 0.28, rotation: 0, opacity: 0.96 },
    sleeveTransform: { x: 0, y: -4, scale: 0.5, rotation: 0, opacity: 0.95 },
    getArtworks: buildDragonArtworks,
  },
  {
    id: 'tiger-design',
    name: 'Tiger Design',
    shortLabel: 'Tiger',
    japaneseTitle: '白虎 · BYAKKO GUARDIAN',
    category: 'Mythology & Yakuza',
    primaryBrand: 'draken',
    tagline: 'White Tiger Crest of the Western Shrine',
    description:
      'Fierce Kyoto shrine guardian tiger drawn with razor-sharp amber stripes and crimson gaze. Tailored to wrap cleanly across every cut and garment color.',
    editionNote: 'High-density matte pigment · Dual front emblem & full shrine backplate',
    defaultBackgroundId: 'dr-wooden-interior',
    recommendedBackgroundIds: [
      'dr-wooden-interior',
      'dr-tattoo-studio',
      'dr-dragon-temple',
      'dr-japanese-street',
    ],
    recommendedSilhouette: 'sweatshirt',
    defaultColorName: 'Charcoal',
    cardAccentHex: '#e0a938',
    frontTransform: { x: 0, y: -2, scale: 0.78, rotation: 0, opacity: 0.96 },
    backTransform: { x: 0, y: -4, scale: 0.82, rotation: 0, opacity: 0.96 },
    chestTransform: { x: 18, y: -18, scale: 0.28, rotation: 0, opacity: 0.96 },
    sleeveTransform: { x: 0, y: -4, scale: 0.5, rotation: 0, opacity: 0.95 },
    getArtworks: buildTigerArtworks,
  },
  {
    id: 'yakuza-design',
    name: 'Japanese Yakuza Design',
    shortLabel: 'Japanese Yakuza',
    japaneseTitle: '刺青道 · IREZUMI SYNDICATE',
    category: 'Mythology & Yakuza',
    primaryBrand: 'draken',
    tagline: 'Irezumi Hannya Mask & Underground Kanji Seal',
    description:
      'Inspired by Tokyo back-alley tattoo parlours and traditional woodblock folklore. Features a bold scarlet & gold Hannya crest with vertical kanji stamping.',
    editionNote: 'Multi-pass screenprint · Adaptive ink contrast across light & dark dyes',
    defaultBackgroundId: 'dr-tattoo-studio',
    recommendedBackgroundIds: [
      'dr-tattoo-studio',
      'dr-japanese-street',
      'dr-neon-tokyo',
      'dr-wooden-interior',
    ],
    recommendedSilhouette: 'oversized-tee',
    defaultColorName: 'Black',
    cardAccentHex: '#be123c',
    frontTransform: { x: 0, y: -2, scale: 0.76, rotation: 0, opacity: 0.96 },
    backTransform: { x: 0, y: -4, scale: 0.84, rotation: 0, opacity: 0.96 },
    chestTransform: { x: 18, y: -18, scale: 0.26, rotation: 0, opacity: 0.96 },
    sleeveTransform: { x: 0, y: -4, scale: 0.48, rotation: 0, opacity: 0.95 },
    getArtworks: buildYakuzaArtworks,
  },
  {
    id: 'hellbound-design',
    name: 'Hellbound Design',
    shortLabel: 'Hellbound',
    japaneseTitle: 'OUTLAW · BIKER DIVISION',
    category: 'Biker & Skull',
    primaryBrand: 'hellbound',
    tagline: 'Twin Piston Wings & Open-Road Outlaw Crest',
    description:
      'Built for highway nights and concrete garages. Iconic Hell Bound arch lettering paired with chrome piston wings and crimson division shield.',
    editionNote: 'Heavyweight riding stock · Cracking-resistant soft-hand plastisol',
    defaultBackgroundId: 'hb-underground-garage',
    recommendedBackgroundIds: [
      'hb-underground-garage',
      'hb-motorcycle-workshop',
      'hb-mountain-highway',
      'hb-night-industrial',
    ],
    recommendedSilhouette: 'hoodie',
    defaultColorName: 'Black',
    cardAccentHex: '#dc2626',
    frontTransform: { x: 0, y: -2, scale: 0.78, rotation: 0, opacity: 0.96 },
    backTransform: { x: 0, y: -4, scale: 0.84, rotation: 0, opacity: 0.96 },
    chestTransform: { x: 18, y: -18, scale: 0.27, rotation: 0, opacity: 0.96 },
    sleeveTransform: { x: 0, y: -4, scale: 0.5, rotation: 0, opacity: 0.95 },
    getArtworks: buildHellboundArtworks,
  },
  {
    id: 'skull-design',
    name: 'Skull Design',
    shortLabel: 'Skull',
    japaneseTitle: 'IRON SKULL · WORKSHOP MC',
    category: 'Biker & Skull',
    primaryBrand: 'hellbound',
    tagline: 'Crossed Mechanic Wrenches & Iron Skull Crest',
    description:
      'Raw underground motorcycle workshop iconography. Detailed iron skull framed with crossed steel wrenches and scarlet eye sockets across every silhouette.',
    editionNote: 'Garage studio finish · Deep contrast on Black, Charcoal, Cream & Red',
    defaultBackgroundId: 'hb-motorcycle-workshop',
    recommendedBackgroundIds: [
      'hb-motorcycle-workshop',
      'hb-underground-garage',
      'hb-night-industrial',
      'hb-dark-studio',
    ],
    recommendedSilhouette: 'tshirt',
    defaultColorName: 'Charcoal',
    cardAccentHex: '#b91c1c',
    frontTransform: { x: 0, y: -2, scale: 0.76, rotation: 0, opacity: 0.96 },
    backTransform: { x: 0, y: -4, scale: 0.82, rotation: 0, opacity: 0.96 },
    chestTransform: { x: 18, y: -18, scale: 0.28, rotation: 0, opacity: 0.96 },
    sleeveTransform: { x: 0, y: -4, scale: 0.5, rotation: 0, opacity: 0.95 },
    getArtworks: buildSkullArtworks,
  },
  {
    id: 'samurai-design',
    name: 'Samurai Design',
    shortLabel: 'Samurai',
    japaneseTitle: '武士道 · BUSHIDO BLADE',
    category: 'Mythology & Yakuza',
    primaryBrand: 'draken',
    tagline: 'Ronin Kabuto Helmet & Crossed Katana Seal',
    description:
      'Channeling Edo-era armor lines with crossed katana blades, golden horned kabuto crest, and rising crimson sun emblem.',
    editionNote: 'Curated Draken Studio capsule · Clean front/back & sleeve kanji detail',
    defaultBackgroundId: 'dr-japanese-street',
    recommendedBackgroundIds: [
      'dr-japanese-street',
      'dr-dragon-temple',
      'dr-wooden-interior',
      'dr-neon-tokyo',
    ],
    recommendedSilhouette: 'longsleeve',
    defaultColorName: 'Navy Blue',
    cardAccentHex: '#c9a24d',
    frontTransform: { x: 0, y: -2, scale: 0.76, rotation: 0, opacity: 0.96 },
    backTransform: { x: 0, y: -4, scale: 0.84, rotation: 0, opacity: 0.96 },
    chestTransform: { x: 18, y: -18, scale: 0.28, rotation: 0, opacity: 0.96 },
    sleeveTransform: { x: 0, y: -4, scale: 0.48, rotation: 0, opacity: 0.95 },
    getArtworks: buildSamuraiArtworks,
  },
  {
    id: 'streetwear-design',
    name: 'Streetwear Design',
    shortLabel: 'Streetwear',
    japaneseTitle: 'DIV 07 · CONCRETE COLLECTIVE',
    category: 'Streetwear',
    primaryBrand: 'hellbound',
    tagline: 'Brutalist Coordinates, Barcode & Urban Typography',
    description:
      'Minimalist industrial graphics stamped with Kathmandu valley coordinates, heavy block typography, and clean geometric grid structure built for oversized and cropped cuts.',
    editionNote: 'Signature urban capsule · Looks crisp across all 11 studio garment colors',
    defaultBackgroundId: 'hb-mountain-highway',
    recommendedBackgroundIds: [
      'hb-mountain-highway',
      'hb-dark-studio',
      'hb-underground-garage',
      'dr-neon-tokyo',
    ],
    recommendedSilhouette: 'cropped-hoodie',
    defaultColorName: 'Cream',
    cardAccentHex: '#ef4444',
    frontTransform: { x: 0, y: -2, scale: 0.74, rotation: 0, opacity: 0.96 },
    backTransform: { x: 0, y: -4, scale: 0.82, rotation: 0, opacity: 0.96 },
    chestTransform: { x: 18, y: -18, scale: 0.3, rotation: 0, opacity: 0.96 },
    sleeveTransform: { x: 0, y: -4, scale: 0.5, rotation: 0, opacity: 0.95 },
    getArtworks: buildStreetwearArtworks,
  },
];

export const DESIGN_CATEGORIES: ('All' | DesignCategory)[] = [
  'All',
  'Mythology & Yakuza',
  'Biker & Skull',
  'Streetwear',
];

export function getDesignById(id: string | null | undefined): ClothingDesignCollection | undefined {
  if (!id) return undefined;
  return DESIGN_COLLECTIONS.find((d) => d.id === id);
}

export function getOrderedDesignsForBrand(brand: 'hellbound' | 'draken'): ClothingDesignCollection[] {
  return [...DESIGN_COLLECTIONS].sort((a, b) => {
    if (a.primaryBrand === brand && b.primaryBrand !== brand) return -1;
    if (a.primaryBrand !== brand && b.primaryBrand === brand) return 1;
    return 0;
  });
}
