import { Heart, Trash2, X } from 'lucide-react';
import { formatNpr } from '../data/brandConfig';
import { resolveBrandBackground } from '../data/studioEnvironments';
import { useStore } from '../context/StoreContext';
import { ProductArtwork } from './ProductArtwork';
import { resolveAssetUrl } from '../utils/assetUrl';

export function WishlistDrawer() {
  const {
    wishlistIds,
    wishlistOpen,
    setWishlistOpen,
    toggleWishlist,
    designCollections,
    products,
    mockupTemplates,
    navigate,
  } = useStore();

  if (!wishlistOpen) return null;

  const baseHoodiePrice =
    mockupTemplates.find((t) => t.silhouette === 'hoodie')?.priceNpr ?? 4200;

  const resolvedItems = wishlistIds
    .map((id) => {
      const design = designCollections.find((d) => d.id === id);
      if (design) {
        const prefTpl =
          mockupTemplates.find((t) => t.silhouette === design.recommendedSilhouette) ??
          null;
        const bgId =
          design.primaryBrand === 'hellbound'
            ? 'hb-underground-garage'
            : 'dr-japanese-street';
        const bg = resolveBrandBackground(design.primaryBrand, bgId);
        return {
          kind: 'design' as const,
          id: design.id,
          brand: design.primaryBrand,
          name: design.name,
          subtitle: `${design.category} · ${design.japaneseTitle}`,
          priceNpr: prefTpl?.priceNpr ?? baseHoodiePrice,
          imageUrl: resolveAssetUrl(design.coverImageUrl) || design.getArtworks(false).frontUrl,
          bgUrl: resolveAssetUrl(bg.photoUrl),
          svgVariant: '',
        };
      }
      const product = products.find((p) => p.id === id);
      if (product) {
        return {
          kind: 'product' as const,
          id: product.id,
          brand: product.brand,
          name: product.name,
          subtitle: product.category,
          priceNpr: product.priceNpr,
          imageUrl: product.images?.[0] || '',
          bgUrl: '',
          svgVariant: product.svgVariant,
        };
      }
      return null;
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Wishlist"
      onClick={() => setWishlistOpen(false)}
    >
      <div
        className="w-full max-w-md bg-[#0d0d10] text-zinc-100 h-full flex flex-col border-l border-zinc-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-zinc-800 flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-zinc-500">
              Saved Archive
            </p>
            <h2 className="font-luxury text-2xl font-medium">
              Wishlist ({resolvedItems.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setWishlistOpen(false)}
            aria-label="Close wishlist"
            className="p-2 border border-zinc-800 hover:border-zinc-500 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {resolvedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-4">
              <Heart className="w-10 h-10 text-zinc-700" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-zinc-200">
                  Your wishlist is currently empty
                </p>
                <p className="text-xs text-zinc-500 max-w-[260px]">
                  Tap the heart icon on any design or garment to save it for quick access later.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setWishlistOpen(false);
                  navigate('hellbound');
                }}
                className="px-5 py-2.5 bg-white text-neutral-950 text-xs font-semibold uppercase tracking-[0.16em] hover:bg-zinc-200 transition-colors"
              >
                Explore Designs
              </button>
            </div>
          ) : (
            resolvedItems.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 pb-4 border-b border-zinc-800/80 last:border-b-0"
              >
                <button
                  type="button"
                  onClick={() => {
                    setWishlistOpen(false);
                    navigate(item.kind === 'design' ? 'design' : 'product', item.id);
                  }}
                  className="relative w-20 h-24 shrink-0 bg-black border border-zinc-800 overflow-hidden"
                >
                  {item.bgUrl && (
                    <img
                      src={item.bgUrl}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="absolute inset-0 w-full h-full object-cover opacity-50"
                    />
                  )}
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className={`relative z-10 w-full h-full ${
                        item.kind === 'design' ? 'object-contain p-1.5' : 'object-cover'
                      }`}
                    />
                  ) : (
                    <ProductArtwork
                      brand={item.brand}
                      svgVariant={item.svgVariant}
                      alt={item.name}
                      className="w-full h-full"
                    />
                  )}
                </button>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                      {item.brand === 'hellbound'
                        ? 'Hell Bound'
                        : item.brand === 'draken'
                          ? 'Draken Studio'
                          : 'Glasskin Nepal'}
                    </p>
                    <h3 className="text-sm font-semibold text-zinc-100 leading-snug truncate mt-0.5">
                      {item.name}
                    </h3>
                    <p className="text-xs text-zinc-500 truncate mt-0.5">{item.subtitle}</p>
                    <p className="text-sm font-medium text-[#e5dec9] tabular-nums mt-1.5">
                      {item.kind === 'design' ? 'From ' : ''}
                      {formatNpr(item.priceNpr)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 mt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setWishlistOpen(false);
                        navigate(item.kind === 'design' ? 'design' : 'product', item.id);
                      }}
                      className="px-3.5 py-1.5 bg-white hover:bg-zinc-200 text-neutral-950 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors"
                    >
                      View Piece
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(item.id)}
                      aria-label={`Remove ${item.name} from wishlist`}
                      className="p-1.5 text-zinc-500 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
