import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  ChevronLeft,
  ChevronRight,
  X,
  ZoomIn,
} from 'lucide-react';
import { BRAND_DEFAULT_DETAILS, DETAIL_MACRO_PHOTOS } from '../../utils/designAdapter';
import { resolveBrandBackground } from '../../data/studioEnvironments';
import { GarmentSilhouette } from '../../types/store';
import { resolveAssetUrl } from '../../utils/assetUrl';
import { Garment3DStage } from '../Garment3DStage';

export interface ProductGalleryProps {
  brand: 'hellbound' | 'draken';
  designName: string;
  silhouette: GarmentSilhouette;
  silhouetteLabel: string;
  colorName: string;
  colorHex: string;
  frontArtworkUrl: string;
  backArtworkUrl: string;
  sleeveArtworkUrl: string;
  extraPhotos: string[];
}

interface GallerySlide {
  id: string;
  label: string;
  caption: string;
  kind: '3d' | 'photo' | 'composite-front' | 'composite-back' | 'composite-side';
  imageUrl?: string;
}

export function ProductGallery({
  brand,
  designName,
  silhouette,
  silhouetteLabel,
  colorName,
  colorHex,
  frontArtworkUrl,
  backArtworkUrl,
  sleeveArtworkUrl,
  extraPhotos,
}: ProductGalleryProps) {
  const isDraken = brand === 'draken';
  const accentText = isDraken ? 'text-[#c9a24d]' : 'text-red-500';
  const activeBorder = isDraken ? 'border-[#c9a24d]' : 'border-red-600';
  const bgPreset = useMemo(
    () =>
      resolveBrandBackground(
        brand,
        brand === 'hellbound' ? 'hb-underground-garage' : 'dr-japanese-street'
      ),
    [brand]
  );

  const slides: GallerySlide[] = useMemo(() => {
    const defaults = BRAND_DEFAULT_DETAILS[brand];
    const base: GallerySlide[] = [
      {
        id: '3d-studio',
        label: '3D',
        caption: `360° ${silhouetteLabel} · ${colorName}`,
        kind: '3d',
      },
      {
        id: 'front-view',
        label: 'Front',
        caption: `${designName} — Front View in ${colorName}`,
        kind: 'composite-front',
        imageUrl: resolveAssetUrl('/assets/hoodie_clean_front.png'),
      },
      {
        id: 'back-view',
        label: 'Back',
        caption: `${designName} — Back View in ${colorName}`,
        kind: 'composite-back',
        imageUrl: resolveAssetUrl('/assets/hoodie_clean_back.png'),
      },
      {
        id: 'side-view',
        label: 'Detail',
        caption: `${designName} — Sleeve Print Detail`,
        kind: 'composite-side',
        imageUrl: sleeveArtworkUrl || frontArtworkUrl,
      },
      {
        id: 'fabric-macro',
        label: 'Fabric',
        caption: 'Heavyweight cotton fleece texture & flatlock seams',
        kind: 'photo',
        imageUrl: DETAIL_MACRO_PHOTOS.fabric,
      },
      {
        id: 'print-macro',
        label: 'Print',
        caption: 'Cured silkscreen ink & crisp linework finish',
        kind: 'photo',
        imageUrl: DETAIL_MACRO_PHOTOS.print,
      },
      {
        id: 'lifestyle',
        label: 'Look',
        caption:
          brand === 'hellbound'
            ? 'Hell Bound editorial campaign'
            : 'Draken Studio editorial campaign',
        kind: 'photo',
        imageUrl: defaults.lifestylePhoto,
      },
    ];

    extraPhotos
      .filter((u) => Boolean(u && u.trim()))
      .forEach((url, idx) => {
        base.push({
          id: `custom-${idx}`,
          label: `Photo ${idx + 1}`,
          caption: `${designName} — Studio Photo ${idx + 1}`,
          kind: 'photo',
          imageUrl: url,
        });
      });

    return base;
  }, [brand, designName, silhouetteLabel, colorName, frontArtworkUrl, sleeveArtworkUrl, extraPhotos]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [isHoverZooming, setIsHoverZooming] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (activeIndex >= slides.length) {
      setActiveIndex(0);
    }
  }, [slides.length, activeIndex]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') setActiveIndex((prev) => (prev + 1) % slides.length);
      if (e.key === 'ArrowLeft') setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, slides.length]);

  const current = slides[activeIndex] ?? slides[0];
  const isLightGarment =
    colorHex.toLowerCase() === '#f4f4f2' ||
    colorHex.toLowerCase() === '#f5f0e6' ||
    colorHex.toLowerCase() === '#e5dec9' ||
    colorName.toLowerCase().includes('white') ||
    colorName.toLowerCase().includes('bone') ||
    colorName.toLowerCase().includes('cream');

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % slides.length);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (current.kind === '3d') return;
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (current.kind === '3d' || touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 45) {
      if (delta < 0) goNext();
      else goPrev();
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (current.kind === '3d') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const renderSlideVisual = (slide: GallerySlide, forLightbox = false) => {
    if (slide.kind === '3d') {
      return (
        <div className="w-full max-h-[560px] overflow-hidden">
          <Garment3DStage
            brand={brand}
            designName={designName}
            silhouette={silhouette}
            silhouetteLabel={silhouetteLabel}
            colorName={colorName}
            colorHex={colorHex}
            frontArtworkUrl={frontArtworkUrl}
            backArtworkUrl={backArtworkUrl}
            sleeveArtworkUrl={sleeveArtworkUrl}
          />
        </div>
      );
    }

    if (slide.kind === 'composite-front' || slide.kind === 'composite-back') {
      const isFront = slide.kind === 'composite-front';
      const artwork = isFront ? frontArtworkUrl : backArtworkUrl;
      const baseImg = slide.imageUrl ?? '';
      return (
        <div
          className={`relative w-full ${
            forLightbox ? 'aspect-[4/3] max-h-[82vh]' : 'aspect-[4/4.3] max-h-[600px]'
          } bg-[#09090c] overflow-hidden select-none`}
        >
          {bgPreset.photoUrl && (
            <img
              src={resolveAssetUrl(bgPreset.photoUrl)}
              alt=""
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-50"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/45" />

          <div
            className="relative z-10 w-full h-full flex items-center justify-center p-8 sm:p-12 transition-transform duration-150 ease-out"
            style={
              !forLightbox && isHoverZooming
                ? { transform: 'scale(1.85)', transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%` }
                : undefined
            }
          >
            <div className="relative w-full max-w-[440px] aspect-[4/4.4] flex items-center justify-center">
              {!failedImages[slide.id] && baseImg ? (
                <>
                  <img
                    src={resolveAssetUrl(baseImg)}
                    alt={slide.caption}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [slide.id]: true }))
                    }
                    className="w-full h-full object-contain drop-shadow-[0_28px_40px_rgba(0,0,0,0.85)]"
                    style={{
                      filter: isLightGarment
                        ? 'brightness(1.06) contrast(0.95)'
                        : 'brightness(0.55) contrast(1.18)',
                    }}
                  />
                  <div
                    className="absolute inset-0 pointer-events-none opacity-45 mix-blend-color"
                    style={{ backgroundColor: colorHex }}
                  />
                  {artwork && (
                    <img
                      src={artwork}
                      alt=""
                      referrerPolicy="no-referrer"
                      className={`absolute pointer-events-none object-contain ${
                        isFront
                          ? 'w-[30%] top-[27%] left-1/2 -translate-x-1/2'
                          : 'w-[36%] top-[26%] left-1/2 -translate-x-1/2'
                      } drop-shadow-[0_4px_14px_rgba(0,0,0,0.5)]`}
                    />
                  )}
                </>
              ) : (
                artwork && (
                  <img
                    src={artwork}
                    alt={slide.caption}
                    referrerPolicy="no-referrer"
                    className="w-2/3 h-2/3 object-contain"
                  />
                )
              )}
            </div>
          </div>
        </div>
      );
    }

    if (slide.kind === 'composite-side') {
      return (
        <div
          className={`relative w-full ${
            forLightbox ? 'aspect-[4/3] max-h-[82vh]' : 'aspect-[4/4.3] max-h-[600px]'
          } bg-[#09090c] overflow-hidden select-none`}
        >
          {bgPreset.photoUrl && (
            <img
              src={resolveAssetUrl(bgPreset.photoUrl)}
              alt=""
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-45 scale-105"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/40 to-black/90" />

          <div
            className="relative z-10 w-full h-full flex flex-col items-center justify-center p-10 transition-transform duration-150 ease-out"
            style={
              !forLightbox && isHoverZooming
                ? { transform: 'scale(1.8)', transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%` }
                : undefined
            }
          >
            <div
              className="relative w-full max-w-[340px] aspect-square p-8 flex items-center justify-center"
              style={{
                background: `radial-gradient(circle at 35% 30%, ${colorHex}45 0%, #0d0d11 75%)`,
              }}
            >
              <img
                src={slide.imageUrl || frontArtworkUrl}
                alt={slide.caption}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain drop-shadow-[0_14px_28px_rgba(0,0,0,0.75)]"
              />
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        className={`relative w-full ${
          forLightbox ? 'max-h-[82vh] aspect-[4/3]' : 'aspect-[4/4.3] max-h-[600px]'
        } bg-[#09090c] overflow-hidden select-none`}
      >
        {!failedImages[slide.id] && slide.imageUrl ? (
          <img
            src={resolveAssetUrl(slide.imageUrl)}
            alt={slide.caption}
            referrerPolicy="no-referrer"
            onError={() => setFailedImages((prev) => ({ ...prev, [slide.id]: true }))}
            className="w-full h-full object-cover transition-transform duration-150 ease-out"
            style={
              !forLightbox && isHoverZooming
                ? { transform: 'scale(1.9)', transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%` }
                : undefined
            }
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-zinc-500">
            Studio photo unavailable
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Main Large Product Visual */}
      <div
        className="relative bg-[#08080a] overflow-hidden group"
        onMouseEnter={() => {
          if (current.kind !== '3d') setIsHoverZooming(true);
        }}
        onMouseLeave={() => setIsHoverZooming(false)}
        onMouseMove={handleMouseMove}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={() => {
          if (current.kind !== '3d') setLightboxOpen(true);
        }}
      >
        <div className={current.kind === '3d' ? '' : 'cursor-zoom-in'}>
          {renderSlideVisual(current)}
        </div>

        {/* Minimal Photo Controls (never overlaid over WebGL canvas) */}
        {current.kind !== '3d' && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Previous view"
              className="absolute left-3 top-1/2 -translate-y-1/2 z-20 p-2 bg-black/60 hover:bg-black/85 text-white transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Next view"
              className="absolute right-3 top-1/2 -translate-y-1/2 z-20 p-2 bg-black/60 hover:bg-black/85 text-white transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxOpen(true);
              }}
              aria-label="Expand image"
              className="absolute right-3 bottom-3 z-20 p-2 bg-black/65 hover:bg-black/90 text-zinc-200 transition-colors"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </>
        )}
      </div>

      {/* Neat Wrapping Thumbnail Grid (zero horizontal scroll!) */}
      <div className="grid grid-cols-4 sm:grid-cols-7 gap-2.5">
        {slides.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => {
                setActiveIndex(idx);
                setIsHoverZooming(false);
              }}
              className={`group text-left transition-opacity focus-visible:outline-none ${
                isActive ? 'opacity-100' : 'opacity-55 hover:opacity-90'
              }`}
            >
              <div
                className={`relative aspect-square w-full bg-[#0d0d11] overflow-hidden border-b-2 transition-colors ${
                  isActive ? activeBorder : 'border-transparent'
                }`}
              >
                {slide.kind === '3d' ? (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-1 bg-zinc-950">
                    <Box className={`w-4 h-4 ${accentText}`} />
                    <span className="text-[9px] uppercase tracking-[0.14em] text-zinc-300">
                      360°
                    </span>
                  </div>
                ) : slide.kind === 'composite-front' || slide.kind === 'composite-back' ? (
                  <div className="relative w-full h-full flex items-center justify-center p-1.5 bg-zinc-950">
                    {slide.imageUrl && (
                      <img
                        src={slide.imageUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-contain"
                        style={{
                          filter: isLightGarment ? 'brightness(1.05)' : 'brightness(0.6)',
                        }}
                      />
                    )}
                    <img
                      src={slide.kind === 'composite-front' ? frontArtworkUrl : backArtworkUrl}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="absolute w-4 h-4 object-contain top-[30%] left-1/2 -translate-x-1/2"
                    />
                  </div>
                ) : slide.kind === 'composite-side' ? (
                  <div className="w-full h-full flex items-center justify-center p-2 bg-zinc-950">
                    <img
                      src={slide.imageUrl || frontArtworkUrl}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <img
                    src={slide.imageUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <span className="block text-center text-[10px] tracking-wide mt-1.5 text-zinc-400">
                {slide.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && current.kind !== '3d' && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Expanded product image"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close zoom view"
            className="absolute top-4 right-4 z-30 p-2.5 bg-black/70 text-white hover:opacity-80"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label="Previous image"
            className="absolute left-4 top-1/2 -translate-y-1/2 z-30 p-3 bg-black/70 text-white hover:opacity-80"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div
            className="w-full max-w-5xl bg-[#08080a] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {renderSlideVisual(current, true)}
            <div className="px-5 py-3 flex items-center justify-between gap-4 text-xs text-zinc-300">
              <span>{current.caption}</span>
              <span className="tabular-nums text-zinc-500">
                {activeIndex + 1} / {slides.length}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label="Next image"
            className="absolute right-4 top-1/2 -translate-y-1/2 z-30 p-3 bg-black/70 text-white hover:opacity-80"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
