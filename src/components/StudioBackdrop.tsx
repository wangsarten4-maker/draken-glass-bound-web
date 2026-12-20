import React from 'react';
import {
  LightingPreset,
  StudioBackgroundPreset,
} from '../data/studioEnvironments';
import { resolveAssetUrl } from '../utils/assetUrl';

export function buildBackdropMotifMarkup(
  bg: StudioBackgroundPreset,
  light: LightingPreset
): string {
  const accent = bg.accentColor;
  const glow = bg.secondaryGlow;

  if (bg.motif === 'hb-garage') {
    return `
      <!-- Rolling steel shutter door upper background -->
      <rect x="40" y="20" width="520" height="380" fill="rgba(22,22,26,0.55)" stroke="rgba(255,255,255,0.06)" />
      ${Array.from({ length: 14 }, (_, i) => `<line x1="45" y1="${40 + i * 24}" x2="555" y2="${40 + i * 24}" stroke="rgba(255,255,255,0.05)" stroke-width="2" />`).join('')}
      <!-- Overhead industrial cage lamps -->
      <line x1="150" y1="0" x2="150" y2="64" stroke="rgba(161,161,170,0.4)" stroke-width="2" />
      <path d="M126 64 L174 64 L162 46 L138 46 Z" fill="#18181b" stroke="rgba(255,255,255,0.22)" />
      <ellipse cx="150" cy="68" rx="18" ry="6" fill="rgba(248,113,113,0.45)" />
      <line x1="450" y1="0" x2="450" y2="64" stroke="rgba(161,161,170,0.4)" stroke-width="2" />
      <path d="M426 64 L474 64 L462 46 L438 46 Z" fill="#18181b" stroke="rgba(255,255,255,0.22)" />
      <ellipse cx="450" cy="68" rx="18" ry="6" fill="rgba(228,228,231,0.45)" />
      <!-- Left silhouette: custom cafe-racer motorcycle wheel & tank -->
      <g opacity="0.52" stroke="rgba(212,212,216,0.24)" fill="rgba(10,10,13,0.92)">
        <circle cx="96" cy="525" r="64" stroke-width="10" />
        <circle cx="96" cy="525" r="42" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1.5" />
        <path d="M74 446 L168 438 L194 466 L146 516 L96 525 Z" stroke-width="2" />
        <circle cx="176" cy="434" r="14" fill="rgba(254,242,242,0.55)" stroke="rgba(255,255,255,0.3)" />
        <!-- Right rear tire & dual exhaust silhouette -->
        <circle cx="516" cy="532" r="58" stroke-width="10" />
        <path d="M428 486 L520 500 L544 514 L434 516 Z" stroke-width="2" />
        <circle cx="496" cy="466" r="8" fill="${accent}" opacity="0.7" />
      </g>
      <!-- Concrete floor perspective lines -->
      <rect x="0" y="575" width="600" height="225" fill="rgba(14,15,18,0.72)" />
      <line x1="0" y1="575" x2="600" y2="575" stroke="rgba(255,255,255,0.09)" stroke-width="1.5" />
      <line x1="180" y1="575" x2="40" y2="800" stroke="rgba(255,255,255,0.05)" stroke-width="1" />
      <line x1="420" y1="575" x2="560" y2="800" stroke="rgba(255,255,255,0.05)" stroke-width="1" />
    `;
  }

  if (bg.motif === 'hb-workshop') {
    return `
      <!-- Left steel tool cabinet & pegboard -->
      <rect x="28" y="130" width="136" height="445" fill="rgba(24,24,28,0.85)" stroke="rgba(255,255,255,0.08)" />
      <rect x="38" y="340" width="116" height="235" fill="rgba(127,29,29,0.28)" stroke="rgba(220,38,38,0.22)" />
      ${Array.from({ length: 6 }, (_, i) => `<rect x="46" y="${354 + i * 34}" width="100" height="24" fill="rgba(20,20,24,0.8)" stroke="rgba(255,255,255,0.12)" /><line x1="78" y1="${366 + i * 34}" x2="114" y2="${366 + i * 34}" stroke="rgba(212,212,216,0.45)" stroke-width="2" />`).join('')}
      <!-- Pegboard wrench silhouettes -->
      <g stroke="rgba(212,212,216,0.22)" stroke-width="3" stroke-linecap="round">
        <line x1="60" y1="165" x2="60" y2="265" /><line x1="84" y1="165" x2="84" y2="250" /><line x1="108" y1="165" x2="108" y2="275" /><line x1="132" y1="165" x2="132" y2="240" />
      </g>
      <!-- Right workshop hydraulic lift pillar & steel shelving -->
      <rect x="454" y="90" width="28" height="485" fill="rgba(38,38,44,0.72)" stroke="rgba(255,255,255,0.09)" />
      <rect x="488" y="210" width="94" height="365" fill="rgba(20,20,24,0.75)" stroke="rgba(255,255,255,0.07)" />
      ${Array.from({ length: 4 }, (_, i) => `<line x1="488" y1="${265 + i * 75}" x2="582" y2="${265 + i * 75}" stroke="rgba(255,255,255,0.1)" stroke-width="2" />`).join('')}
      <rect x="0" y="575" width="600" height="225" fill="rgba(12,12,15,0.78)" />
      <line x1="0" y1="575" x2="600" y2="575" stroke="rgba(255,255,255,0.11)" stroke-width="1.5" />
    `;
  }

  if (bg.motif === 'hb-night') {
    return `
      <!-- Industrial multi-pane factory window -->
      <rect x="70" y="34" width="460" height="260" fill="rgba(148,163,184,0.06)" stroke="rgba(255,255,255,0.1)" stroke-width="2" />
      ${[185, 300, 415].map((x) => `<line x1="${x}" y1="34" x2="${x}" y2="294" stroke="rgba(15,23,42,0.85)" stroke-width="5" />`).join('')}
      ${[120, 205].map((y) => `<line x1="70" y1="${y}" x2="530" y2="${y}" stroke="rgba(15,23,42,0.85)" stroke-width="5" />`).join('')}
      <!-- Diagonal moonlight shafts -->
      <polygon points="100,40 240,40 390,590 190,590" fill="rgba(203,213,225,0.045)" />
      <polygon points="320,40 460,40 570,590 430,590" fill="rgba(203,213,225,0.035)" />
      <!-- Vertical crimson garage light bar -->
      <rect x="34" y="160" width="6" height="320" fill="rgba(220,38,38,0.8)" />
      <rect x="560" y="160" width="6" height="320" fill="rgba(148,163,184,0.45)" />
      <!-- Rain-slicked wet concrete reflections -->
      <rect x="0" y="572" width="600" height="228" fill="rgba(9,10,14,0.82)" />
      <ellipse cx="220" cy="650" rx="140" ry="18" fill="rgba(220,38,38,0.12)" />
      <ellipse cx="400" cy="675" rx="130" ry="14" fill="rgba(148,163,184,0.09)" />
    `;
  }

  if (bg.motif === 'hb-highway') {
    return `
      <!-- Dramatic twilight mountain ridges -->
      <polygon points="0,420 110,305 220,375 335,280 460,360 600,295 600,565 0,565" fill="rgba(16,18,24,0.82)" />
      <polygon points="0,465 140,390 270,445 405,365 530,420 600,385 600,575 0,575" fill="rgba(11,11,14,0.9)" />
      <!-- Vanishing open highway asphalt -->
      <rect x="0" y="565" width="600" height="235" fill="rgba(10,10,12,0.88)" />
      <line x1="250" y1="565" x2="65" y2="800" stroke="rgba(255,255,255,0.14)" stroke-width="2" />
      <line x1="350" y1="565" x2="535" y2="800" stroke="rgba(255,255,255,0.14)" stroke-width="2" />
      <line x1="300" y1="585" x2="300" y2="790" stroke="rgba(220,38,38,0.35)" stroke-width="3" stroke-dasharray="18 16" />
    `;
  }

  if (bg.motif === 'hb-studio') {
    return `
      <!-- Dark industrial cyclorama cove & steel seam floor -->
      <path d="M0 545 Q300 585 600 545 L600 800 L0 800 Z" fill="rgba(9,9,11,0.72)" />
      <line x1="0" y1="578" x2="600" y2="578" stroke="rgba(255,255,255,0.07)" stroke-width="1" />
      <!-- Hard studio rim panel reflections -->
      <rect x="28" y="90" width="12" height="420" fill="rgba(185,28,28,0.22)" />
      <rect x="560" y="90" width="12" height="420" fill="rgba(244,244,245,0.14)" />
    `;
  }

  // --- DRAKEN STUDIO EXCLUSIVE JAPANESE SCENES ---
  if (bg.motif === 'dr-street') {
    return `
      <!-- Traditional Japanese tiled wooden eaves upper left & right -->
      <polygon points="0,0 185,0 155,108 0,138" fill="rgba(18,13,10,0.92)" stroke="rgba(201,162,77,0.22)" />
      <polygon points="600,0 415,0 445,108 600,138" fill="rgba(18,13,10,0.92)" stroke="rgba(201,162,77,0.22)" />
      <!-- Glowing Crimson & Gold Chochin Paper Lanterns -->
      <g>
        <line x1="92" y1="115" x2="92" y2="150" stroke="#c9a24d" stroke-width="2" />
        <ellipse cx="92" cy="186" rx="28" ry="38" fill="rgba(185,28,28,0.88)" stroke="rgba(253,224,142,0.55)" stroke-width="1.5" />
        <ellipse cx="92" cy="186" rx="18" ry="26" fill="rgba(251,191,36,0.32)" />
        <rect x="78" y="148" width="28" height="7" fill="#18120c" />
        <rect x="78" y="220" width="28" height="7" fill="#18120c" />
        <line x1="508" y1="115" x2="508" y2="155" stroke="#c9a24d" stroke-width="2" />
        <ellipse cx="508" cy="192" rx="26" ry="36" fill="rgba(201,162,77,0.75)" stroke="rgba(254,243,199,0.6)" stroke-width="1.5" />
        <rect x="494" y="155" width="28" height="6" fill="#18120c" />
        <rect x="494" y="225" width="28" height="6" fill="#18120c" />
      </g>
      <!-- Wet dark stone alley floor + lantern puddle reflections -->
      <rect x="0" y="572" width="600" height="228" fill="rgba(10,8,6,0.84)" />
      <ellipse cx="120" cy="655" rx="90" ry="18" fill="rgba(185,28,28,0.18)" />
      <ellipse cx="485" cy="665" rx="85" ry="16" fill="rgba(201,162,77,0.16)" />
    `;
  }

  if (bg.motif === 'dr-wooden') {
    return `
      <!-- Traditional Japanese Dark Timber Posts & Backlit Shoji Lattice Screens -->
      <rect x="40" y="40" width="130" height="530" fill="rgba(217,168,78,0.12)" stroke="rgba(34,23,14,0.95)" stroke-width="8" />
      <rect x="430" y="40" width="130" height="530" fill="rgba(217,168,78,0.12)" stroke="rgba(34,23,14,0.95)" stroke-width="8" />
      ${[75, 110, 145].map((x) => `<line x1="${x}" y1="40" x2="${x}" y2="570" stroke="rgba(28,19,12,0.85)" stroke-width="2" />`).join('')}
      ${[465, 500, 535].map((x) => `<line x1="${x}" y1="40" x2="${x}" y2="570" stroke="rgba(28,19,12,0.85)" stroke-width="2" />`).join('')}
      ${Array.from({ length: 10 }, (_, i) => `<line x1="40" y1="${88 + i * 48}" x2="170" y2="${88 + i * 48}" stroke="rgba(28,19,12,0.85)" stroke-width="2" /><line x1="430" y1="${88 + i * 48}" x2="560" y2="${88 + i * 48}" stroke="rgba(28,19,12,0.85)" stroke-width="2" />`).join('')}
      <!-- Overhead Cedar Lintels -->
      <rect x="0" y="0" width="600" height="44" fill="rgba(22,15,10,0.95)" />
      <rect x="0" y="570" width="600" height="230" fill="rgba(16,11,7,0.9)" />
      <line x1="0" y1="570" x2="600" y2="570" stroke="rgba(201,162,77,0.22)" stroke-width="2" />
    `;
  }

  if (bg.motif === 'dr-tattoo') {
    return `
      <!-- Framed Irezumi Dragon & Wave Parchment Scrolls -->
      <g opacity="0.72">
        <rect x="34" y="88" width="128" height="370" fill="rgba(36,28,20,0.65)" stroke="#c9a24d" stroke-width="1.5" />
        <rect x="44" y="102" width="108" height="342" fill="rgba(196,174,132,0.12)" stroke="rgba(201,162,77,0.25)" />
        <!-- Dragon spine curve & seigaiha waves inside left scroll -->
        <path d="M62 400 C120 350 65 280 125 220 C145 190 78 148 110 124" fill="none" stroke="rgba(201,162,77,0.42)" stroke-width="4" stroke-linecap="round" />
        <circle cx="110" cy="128" r="14" fill="none" stroke="rgba(185,28,28,0.55)" stroke-width="2" />
        <rect x="438" y="88" width="128" height="370" fill="rgba(36,28,20,0.65)" stroke="#c9a24d" stroke-width="1.5" />
        <rect x="448" y="102" width="108" height="342" fill="rgba(196,174,132,0.12)" stroke="rgba(201,162,77,0.25)" />
        <!-- Tiger/Cloud swirl motif inside right scroll -->
        <path d="M532 396 C472 345 535 275 478 215 C455 182 522 146 490 124" fill="none" stroke="rgba(185,28,28,0.48)" stroke-width="4" stroke-linecap="round" />
        <circle cx="502" cy="272" r="24" fill="none" stroke="rgba(201,162,77,0.34)" stroke-width="1.5" />
      </g>
      <rect x="0" y="572" width="600" height="228" fill="rgba(11,9,8,0.88)" />
      <line x1="0" y1="572" x2="600" y2="572" stroke="rgba(201,162,77,0.18)" stroke-width="1.5" />
    `;
  }

  if (bg.motif === 'dr-neon') {
    return `
      <!-- Tokyo Backstreet Vertical Neon Tubes -->
      <rect x="48" y="70" width="18" height="310" rx="4" fill="rgba(225,29,72,0.68)" />
      <rect x="52" y="74" width="10" height="302" fill="rgba(255,228,230,0.62)" />
      <rect x="86" y="135" width="12" height="215" rx="3" fill="rgba(234,179,8,0.55)" />
      <rect x="530" y="85" width="18" height="295" rx="4" fill="rgba(201,162,77,0.62)" />
      <rect x="498" y="145" width="12" height="210" rx="3" fill="rgba(190,18,60,0.65)" />
      <!-- Overhead Tokyo alley utility wires -->
      <path d="M0 62 Q300 94 600 54" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1.2" />
      <path d="M0 84 Q300 120 600 78" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1" />
      <!-- Wet neon street floor reflections -->
      <rect x="0" y="572" width="600" height="228" fill="rgba(7,5,7,0.86)" />
      <ellipse cx="95" cy="655" rx="58" ry="18" fill="rgba(225,29,72,0.22)" />
      <ellipse cx="520" cy="660" rx="58" ry="18" fill="rgba(234,179,8,0.18)" />
    `;
  }

  if (bg.motif === 'dr-temple') {
    return `
      <!-- Monumental Temple Lacquered Pillars & Curved Roof Beam -->
      <rect x="44" y="0" width="46" height="580" fill="rgba(24,14,10,0.92)" stroke="rgba(201,162,77,0.22)" />
      <rect x="510" y="0" width="46" height="580" fill="rgba(24,14,10,0.92)" stroke="rgba(201,162,77,0.22)" />
      <path d="M0 78 Q300 112 600 78 L600 42 Q300 74 0 42 Z" fill="rgba(20,13,9,0.96)" stroke="rgba(201,162,77,0.28)" />
      <!-- Hanging Temple Bronze Lanterns -->
      <line x1="145" y1="88" x2="145" y2="142" stroke="#c9a24d" stroke-width="2" />
      <polygon points="124,142 166,142 158,202 132,202" fill="rgba(201,162,77,0.24)" stroke="#c9a24d" stroke-width="1.5" />
      <circle cx="145" cy="172" r="10" fill="rgba(251,191,36,0.65)" />
      <line x1="455" y1="88" x2="455" y2="142" stroke="#c9a24d" stroke-width="2" />
      <polygon points="434,142 476,142 468,202 442,202" fill="rgba(201,162,77,0.24)" stroke="#c9a24d" stroke-width="1.5" />
      <circle cx="455" cy="172" r="10" fill="rgba(251,191,36,0.65)" />
      <!-- Subtle antique gold dragon crest aura centered behind hero -->
      <circle cx="300" cy="310" r="145" fill="none" stroke="rgba(201,162,77,0.16)" stroke-width="2" />
      <circle cx="300" cy="310" r="128" fill="none" stroke="rgba(185,28,28,0.16)" stroke-width="1" stroke-dasharray="8 6" />
      <rect x="0" y="575" width="600" height="225" fill="rgba(12,9,6,0.88)" />
    `;
  }

  // dr-luxury editorial studio
  return `
    <defs>
      <pattern id="drSeigaihaBg" width="80" height="40" patternUnits="userSpaceOnUse">
        <path d="M0 40a40 40 0 0 1 80 0M10 40a30 30 0 0 1 60 0M20 40a20 20 0 0 1 40 0M30 40a10 10 0 0 1 20 0" fill="none" stroke="rgba(201,162,77,0.09)" stroke-width="1" />
      </pattern>
    </defs>
    <rect x="0" y="0" width="600" height="580" fill="url(#drSeigaihaBg)" />
    <circle cx="300" cy="300" r="185" fill="none" stroke="${glow}" stroke-opacity="0.14" stroke-width="1.5" />
    <rect x="0" y="575" width="600" height="225" fill="rgba(8,7,6,0.82)" />
    <line x1="0" y1="575" x2="600" y2="575" stroke="rgba(201,162,77,0.22)" stroke-width="1.5" />
  `;
}

export function buildLightingOverlayMarkup(light: LightingPreset): string {
  return `
    <!-- Overhead Key Light Cone -->
    <polygon points="160,0 440,0 560,720 40,720" fill="${light.keyLightColor}" opacity="0.45" />
    <!-- Left & Right Dramatic Rim Washes -->
    <rect x="0" y="0" width="220" height="720" fill="${light.rimLeftColor}" opacity="0.22" />
    <rect x="380" y="0" width="220" height="720" fill="${light.rimRightColor}" opacity="0.22" />
    <!-- Subtle Lower Studio Smoke / Haze -->
    <ellipse cx="180" cy="590" rx="220" ry="70" fill="${light.smokeTint}" />
    <ellipse cx="430" cy="610" rx="210" ry="65" fill="${light.smokeTint}" />
  `;
}

interface StudioBackdropLayerProps {
  preset: StudioBackgroundPreset;
  lighting: LightingPreset;
  customBackgroundUrl: string;
  bgBlur: number;
  bgBrightness: number;
}

export function StudioBackdropLayer({
  preset,
  lighting,
  customBackgroundUrl,
  bgBlur,
  bgBrightness,
}: StudioBackdropLayerProps) {
  const activePhotoUrl = resolveAssetUrl(customBackgroundUrl || preset.photoUrl || '');
  const photoOpacity = customBackgroundUrl ? 0.92 : preset.photoOpacity;
  const motifMarkup = buildBackdropMotifMarkup(preset, lighting);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {/* Base Cinematic Gradient Canvas */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, ${preset.baseTop} 0%, ${preset.baseMid} 56%, ${preset.baseBottom} 100%)`,
        }}
      />

      {/* Depth-of-Field Environment Layer (Photo + Brand Architectural Scene) */}
      <div
        className="absolute inset-0 transition-all duration-300"
        style={{
          filter: `blur(${bgBlur}px) brightness(${bgBrightness}%)`,
          transform: bgBlur > 0 ? `scale(${1 + bgBlur * 0.008})` : 'scale(1)',
        }}
      >
        {activePhotoUrl && (
          <img
            src={activePhotoUrl}
            alt={preset.name}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
            style={{ opacity: photoOpacity }}
          />
        )}

        {/* Brand Architectural Motif SVG (only drawn when preset.motifOpacity > 0) */}
        {!customBackgroundUrl && preset.motifOpacity > 0 && (
          <svg
            viewBox="0 0 600 800"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 w-full h-full"
            style={{ opacity: preset.motifOpacity }}
            dangerouslySetInnerHTML={{ __html: motifMarkup }}
          />
        )}
      </div>

      {/* Subtle center subject-separation scrim so the garment always remains the focal hero */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 62% at 50% 48%, rgba(5,5,7,0.34) 0%, rgba(5,5,7,0.12) 55%, transparent 100%)',
        }}
      />

      {/* Dramatic Directional Lighting & Studio Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 68% 58% at 50% 38%, ${lighting.keyLightColor} 0%, transparent 68%),
            radial-gradient(circle at 12% 48%, ${lighting.rimLeftColor} 0%, transparent 52%),
            radial-gradient(circle at 88% 48%, ${lighting.rimRightColor} 0%, transparent 52%),
            radial-gradient(ellipse 75% 24% at 50% 82%, ${lighting.smokeTint} 0%, transparent 72%)
          `,
        }}
      />

      {/* Contrast Edge Vignette keeping garment as undisputed hero */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 48%, transparent 36%, rgba(0,0,0,${lighting.vignetteOpacity}) 100%)`,
        }}
      />
    </div>
  );
}
