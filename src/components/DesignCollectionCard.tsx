import { ArrowUpRight } from 'lucide-react';
import { formatNpr } from '../data/brandConfig';
import { ClothingDesignCollection } from '../data/designCollections';
import { resolveBrandBackground } from '../data/studioEnvironments';
import { UnifiedDesignCollection } from '../utils/designAdapter';
import { resolveAssetUrl } from '../utils/assetUrl';

interface DesignCollectionCardProps {
  design: ClothingDesignCollection | UnifiedDesignCollection;
  theme: 'hellbound' | 'draken';
  startingPriceNpr: number;
  cutCount: number;
  colorCount: number;
  onSelect: (designId: string) => void;
}

export function DesignCollectionCard({
  design,
  theme,
  startingPriceNpr,
  onSelect,
}: DesignCollectionCardProps) {
  const isDraken = theme === 'draken';
  const backdrop = resolveBrandBackground(design.primaryBrand, design.defaultBackgroundId);
  const artworks = design.getArtworks(false);

  const titleClass = isDraken
    ? 'font-luxury text-2xl font-medium text-[#f3ebd7] group-hover:underline underline-offset-4'
    : 'font-biker text-2xl font-bold uppercase tracking-wide text-white group-hover:underline underline-offset-4';

  const kickerClass = isDraken ? 'text-[#c9a24d]' : 'text-red-500';
  const dividerClass = isDraken ? 'border-[#2b2315]' : 'border-zinc-800/80';

  return (
    <article className="group flex flex-col gap-4">
      <button
        type="button"
        onClick={() => onSelect(design.id)}
        className="block w-full aspect-[4/4.2] bg-[#0d0d10] relative overflow-hidden text-left focus-visible:outline-none"
      >
        {backdrop.photoUrl && (
          <img
            src={resolveAssetUrl(backdrop.photoUrl)}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:scale-105 transition-transform duration-500"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(10,10,12,0.3) 0%, rgba(7,7,9,0.82) 100%)',
          }}
        />
        <div className="relative z-10 w-full h-full flex items-center justify-center p-8">
          <img
            src={artworks.frontUrl}
            alt={design.name}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain drop-shadow-[0_12px_28px_rgba(0,0,0,0.9)] transition-transform duration-500 group-hover:scale-[1.04]"
          />
        </div>
      </button>

      <div className="flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.18em]">
            <span className={kickerClass}>{design.category}</span>
            {design.japaneseTitle && (
              <>
                <span aria-hidden="true" className="opacity-35">·</span>
                <span className="opacity-55">{design.japaneseTitle}</span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={() => onSelect(design.id)}
            className="text-left block w-full"
          >
            <h3 className={`line-clamp-1 ${titleClass}`}>{design.name}</h3>
          </button>
        </div>

        <div className={`flex items-center justify-between gap-3 pt-2.5 border-t ${dividerClass}`}>
          <span className="text-sm font-medium tabular-nums">
            From {formatNpr(startingPriceNpr)}
          </span>
          <button
            type="button"
            onClick={() => onSelect(design.id)}
            className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.14em] opacity-70 hover:opacity-100 transition-opacity whitespace-nowrap shrink-0"
          >
            <span>Shop</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
