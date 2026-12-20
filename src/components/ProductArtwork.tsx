import { useState } from 'react';
import { BrandId } from '../types/store';
import { resolveAssetUrl } from '../utils/assetUrl';

interface ProductArtworkProps {
  brand: BrandId;
  imageUrl?: string;
  svgVariant?: string;
  alt: string;
  className?: string;
  hoverZoom?: boolean;
}

function isSafeDisplayUrl(url: string | undefined): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith('/src/assets/') ||
    trimmed.startsWith('./src/assets/') ||
    trimmed.startsWith('/assets/') ||
    trimmed.startsWith('./assets/') ||
    trimmed.startsWith('/api/uploads/') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://')
  );
}

function BrandVectorComposition({
  brand,
  variant,
  alt,
}: {
  brand: BrandId;
  variant: string;
  alt: string;
}) {
  if (brand === 'hellbound') {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-gradient-to-br from-[#16161a] via-[#101014] to-[#08080a] flex flex-col items-center justify-center p-6 relative overflow-hidden"
      >
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 25% 20%, rgba(185,28,28,0.35), transparent 55%), radial-gradient(circle at 80% 80%, rgba(212,212,216,0.12), transparent 50%)',
          }}
        />
        <svg viewBox="0 0 180 180" className="w-36 h-36 relative z-10 text-zinc-200" fill="none">
          {variant.includes('hoodie') ? (
            <>
              <path
                d="M55 46 C62 28, 118 28, 125 46 L148 72 L134 90 L124 80 L124 146 L56 146 L56 80 L46 90 L32 72 Z"
                stroke="currentColor"
                strokeWidth="2.2"
                fill="#1b1b20"
              />
              <path d="M90 54 L90 146" stroke="#b91c1c" strokeWidth="2" />
              <circle cx="90" cy="86" r="14" stroke="currentColor" strokeWidth="1.5" />
              <path d="M82 86 L98 86 M90 78 L90 94" stroke="#b91c1c" strokeWidth="1.6" />
            </>
          ) : variant.includes('chain') ? (
            <>
              <rect x="44" y="48" width="92" height="58" rx="4" stroke="currentColor" strokeWidth="2" fill="#18181c" />
              <path d="M44 106 Q70 142 108 134 T144 96" stroke="#a1a1aa" strokeWidth="3.5" strokeDasharray="8 4" />
              <circle cx="90" cy="77" r="12" stroke="#b91c1c" strokeWidth="2" />
            </>
          ) : variant.includes('gloves') ? (
            <>
              <path
                d="M52 132 L52 72 C52 60 64 60 64 72 L64 90 L68 54 C68 42 80 42 80 54 L80 86 L86 48 C86 36 98 36 98 48 L98 86 L104 56 C104 44 116 44 116 56 L116 96 L128 84 C136 78 142 88 134 98 L116 126 L116 140 L52 140 Z"
                stroke="currentColor"
                strokeWidth="2.2"
                fill="#1c1c21"
              />
              <path d="M62 94 H110" stroke="#b91c1c" strokeWidth="3" />
            </>
          ) : (
            <>
              <circle cx="90" cy="82" r="38" stroke="currentColor" strokeWidth="2" fill="#18181c" />
              <path d="M68 76 L84 64 L96 64 L112 76 L104 106 L76 106 Z" stroke="#b91c1c" strokeWidth="2" />
              <circle cx="80" cy="82" r="4" fill="currentColor" />
              <circle cx="100" cy="82" r="4" fill="currentColor" />
              <path d="M52 134 H128" stroke="#71717a" strokeWidth="2" />
            </>
          )}
        </svg>
        <span className="relative z-10 mt-3 text-[11px] uppercase tracking-[0.26em] text-zinc-400 font-biker">
          Hell Bound Atelier
        </span>
      </div>
    );
  }

  if (brand === 'glasskin') {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-gradient-to-br from-[#f6f2ea] via-[#efe9dc] to-[#e6dfd1] flex flex-col items-center justify-center p-6 relative overflow-hidden"
      >
        <div
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              'radial-gradient(circle at 75% 20%, rgba(184,155,94,0.18), transparent 52%), radial-gradient(circle at 20% 80%, rgba(107,127,110,0.16), transparent 50%)',
          }}
        />
        <svg viewBox="0 0 180 180" className="w-36 h-36 relative z-10 text-[#4c5c4e]" fill="none">
          {variant.includes('pot') || variant.includes('candle') ? (
            <>
              <rect x="52" y="64" width="76" height="72" rx="6" fill="#fcfaf6" stroke="#b89b5e" strokeWidth="1.8" />
              <path d="M64 64 V136 M76 64 V136 M88 64 V136 M100 64 V136 M112 64 V136" stroke="#d8ceb9" strokeWidth="1.5" />
              <path d="M90 36 C96 46 96 54 90 58 C84 54 84 46 90 36 Z" fill="#d9a441" opacity="0.85" />
            </>
          ) : variant.includes('guasha') ? (
            <>
              <path
                d="M54 92 C50 62 78 46 106 54 C126 60 132 82 118 106 C104 128 74 134 60 116 C56 110 55 100 54 92 Z"
                fill="#d6dfd5"
                stroke="#6b7f6e"
                strokeWidth="2"
              />
              <circle cx="118" cy="118" r="22" fill="#f7f2e8" stroke="#b89b5e" strokeWidth="1.8" />
            </>
          ) : variant.includes('gift') ? (
            <>
              <rect x="46" y="66" width="88" height="68" rx="4" fill="#fcfaf5" stroke="#b89b5e" strokeWidth="2" />
              <path d="M46 86 H134 M90 66 V134" stroke="#b89b5e" strokeWidth="1.8" />
              <path d="M90 66 C76 48 64 58 76 66 M90 66 C104 48 116 58 104 66" stroke="#6b7f6e" strokeWidth="2" />
            </>
          ) : (
            <>
              <rect x="64" y="66" width="52" height="74" rx="10" fill="#fbf8f2" stroke="#b89b5e" strokeWidth="1.8" />
              <rect x="74" y="48" width="32" height="18" rx="3" fill="#e5d9be" stroke="#b89b5e" strokeWidth="1.5" />
              <path d="M90 32 V48" stroke="#6b7f6e" strokeWidth="3" strokeLinecap="round" />
              <circle cx="90" cy="102" r="12" stroke="#6b7f6e" strokeWidth="1.4" />
            </>
          )}
        </svg>
        <span className="relative z-10 mt-3 text-[11px] uppercase tracking-[0.26em] text-[#6b7f6e] font-luxury font-semibold">
          Glasskin Studio
        </span>
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className="w-full h-full bg-gradient-to-br from-[#141210] via-[#0d0c0b] to-[#1a1510] flex flex-col items-center justify-center p-6 relative overflow-hidden"
    >
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 35%, rgba(201,162,77,0.32), transparent 58%), radial-gradient(circle at 80% 85%, rgba(139,30,36,0.28), transparent 50%)',
        }}
      />
      <svg viewBox="0 0 180 180" className="w-36 h-36 relative z-10 text-[#c9a24d]" fill="none">
        <circle cx="90" cy="90" r="52" stroke="currentColor" strokeWidth="1.4" strokeDasharray="4 4" />
        <circle cx="90" cy="90" r="40" stroke="#8b1e24" strokeWidth="1.8" />
        {variant.includes('tiger') ? (
          <>
            <path d="M62 78 Q90 54 118 78 Q114 114 90 124 Q66 114 62 78 Z" stroke="currentColor" strokeWidth="2" />
            <path d="M74 72 L82 82 M106 72 L98 82 M82 104 H98" stroke="#e5dec9" strokeWidth="1.8" />
          </>
        ) : variant.includes('temple') ? (
          <>
            <path d="M48 76 Q90 58 132 76 M58 92 H122 M68 92 V124 M112 92 V124 M54 124 H126" stroke="currentColor" strokeWidth="2" />
            <circle cx="90" cy="56" r="6" fill="#8b1e24" />
          </>
        ) : (
          <>
            <path
              d="M60 112 C62 82 84 62 110 66 C122 68 126 84 112 92 C98 100 84 92 84 80 C84 70 98 66 106 74"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path d="M52 126 Q72 114 92 126 T132 126" stroke="#e5dec9" strokeWidth="1.4" />
          </>
        )}
      </svg>
      <span className="relative z-10 mt-3 text-[11px] uppercase tracking-[0.26em] text-[#c9a24d] font-luxury">
        Draken Archive
      </span>
    </div>
  );
}

export function ProductArtwork({
  brand,
  imageUrl,
  svgVariant = '',
  alt,
  className = '',
  hoverZoom = true,
}: ProductArtworkProps) {
  const [failed, setFailed] = useState(false);
  const validUrl = isSafeDisplayUrl(imageUrl) && !failed;

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {validUrl ? (
        <img
          src={resolveAssetUrl(imageUrl)}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover ${
            hoverZoom ? 'transition-transform duration-500 ease-out group-hover:scale-[1.04]' : ''
          }`}
        />
      ) : (
        <BrandVectorComposition brand={brand} variant={svgVariant} alt={alt} />
      )}
    </div>
  );
}
