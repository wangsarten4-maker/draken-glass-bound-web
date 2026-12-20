import { useMemo, useState } from 'react';
import { Edit3, ImagePlus, Plus, Trash2, X } from 'lucide-react';
import { BRAND_PROFILES, formatNpr, getEffectivePrice } from '../../data/brandConfig';
import { useStore } from '../../context/StoreContext';
import { BrandId, MakeupService, PortfolioItem, Product } from '../../types/store';
import { ProductArtwork } from '../ProductArtwork';
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_PRIMARY_BTN,
  ADMIN_SECONDARY_BTN,
  AdminViewProps,
} from './adminTypes';
import { ImageFieldControl } from './ImageFieldControl';

type SubMode = 'products' | 'services' | 'portfolio';

const EMPTY_PRODUCT = (brand: BrandId): Omit<Product, 'createdAt' | 'updatedAt'> => ({
  id: '',
  brand,
  name: '',
  description: '',
  category: BRAND_PROFILES[brand].categories[1] || 'General',
  priceNpr: 2500,
  discountedPriceNpr: 0,
  images: [],
  sizes: brand === 'glasskin' ? ['Standard'] : ['L', 'XL', 'XXL'],
  colors: brand === 'glasskin' ? ['Natural'] : ['Obsidian Black'],
  available: true,
  featured: false,
  story: '',
  svgVariant: `${brand}-custom`,
});

const EMPTY_SERVICE: Omit<MakeupService, 'createdAt' | 'updatedAt'> = {
  id: '',
  brand: 'glasskin',
  name: '',
  category: 'Bridal Makeup',
  description: '',
  priceNpr: 15000,
  discountedPriceNpr: 0,
  duration: '2.5 Hours · Studio or Venue',
  includes: ['Korean barrier prep', 'Long-wear complexion'],
  images: [],
  available: true,
};

const EMPTY_PORTFOLIO: Omit<PortfolioItem, 'createdAt' | 'updatedAt'> = {
  id: '',
  brand: 'glasskin',
  title: '',
  category: 'Bridal',
  caption: '',
  beforeImage: '',
  afterImage: '',
};

export function AdminProductsView({ notify, setError }: AdminViewProps) {
  const {
    products,
    services,
    portfolio,
    saveProduct,
    deleteProduct,
    saveService,
    deleteService,
    savePortfolioItem,
    deletePortfolioItem,
    uploadMediaAsset,
  } = useStore();

  const [brandFilter, setBrandFilter] = useState<BrandId>('hellbound');
  const [subMode, setSubMode] = useState<SubMode>('products');
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [editingProduct, setEditingProduct] = useState<Omit<Product, 'createdAt' | 'updatedAt'> | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(true);
  const [sizesInput, setSizesInput] = useState('');
  const [colorsInput, setColorsInput] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');

  const [editingService, setEditingService] = useState<Omit<MakeupService, 'createdAt' | 'updatedAt'> | null>(null);
  const [isNewService, setIsNewService] = useState(true);
  const [includesInput, setIncludesInput] = useState('');

  const [editingPortfolio, setEditingPortfolio] = useState<Omit<PortfolioItem, 'createdAt' | 'updatedAt'> | null>(null);
  const [isNewPortfolio, setIsNewPortfolio] = useState(true);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter(
      (p) =>
        p.brand === brandFilter &&
        (!q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
    );
  }, [products, brandFilter, search]);

  const handleOpenNewProduct = () => {
    const draft = EMPTY_PRODUCT(brandFilter);
    setEditingProduct(draft);
    setSizesInput(draft.sizes.join(', '));
    setColorsInput(draft.colors.join(', '));
    setImageUrlInput('');
    setIsNewProduct(true);
  };

  const handleOpenEditProduct = (p: Product) => {
    const { createdAt: _c, updatedAt: _u, ...rest } = p;
    setEditingProduct(rest);
    setSizesInput(p.sizes.join(', '));
    setColorsInput(p.colors.join(', '));
    setImageUrlInput('');
    setIsNewProduct(false);
  };

  const handleUploadProductFiles = async (files: FileList | null) => {
    if (!files || !editingProduct) return;
    setUploadingPhoto(true);
    setError(null);
    try {
      const urls: string[] = [];
      for (const file of Array.from(files).slice(0, 6)) {
        const asset = await uploadMediaAsset(file, {
          label: editingProduct.name || file.name,
          category: 'product',
          brand: editingProduct.brand,
        });
        urls.push(asset.url);
      }
      setEditingProduct((prev) =>
        prev ? { ...prev, images: [...prev.images, ...urls].slice(0, 10) } : prev
      );
      notify(`${urls.length} photo(s) uploaded to media library.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setBusy(true);
    setError(null);
    try {
      const parsedSizes = sizesInput.split(',').map((s) => s.trim()).filter(Boolean);
      const parsedColors = colorsInput.split(',').map((c) => c.trim()).filter(Boolean);
      await saveProduct(
        {
          ...editingProduct,
          sizes: parsedSizes.length > 0 ? parsedSizes : ['Standard'],
          colors: parsedColors.length > 0 ? parsedColors : ['Signature'],
        },
        isNewProduct
      );
      setEditingProduct(null);
      notify(isNewProduct ? 'Product added to store.' : 'Product updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save product.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleAvailable = async (p: Product) => {
    setBusy(true);
    setError(null);
    try {
      const { createdAt: _c, updatedAt: _u, ...rest } = p;
      await saveProduct({ ...rest, available: !p.available }, false);
      notify(`${p.name} marked ${!p.available ? 'Available' : 'Sold Out'}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed updating availability.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleFeatured = async (p: Product) => {
    setBusy(true);
    setError(null);
    try {
      const { createdAt: _c, updatedAt: _u, ...rest } = p;
      await saveProduct({ ...rest, featured: !p.featured }, false);
      notify(`${p.name} ${!p.featured ? 'featured' : 'unfeatured'}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed updating featured flag.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#c9a24d]">Catalog Manager</p>
          <h1 className="font-luxury text-3xl sm:text-4xl text-white mt-1">Products &amp; Services</h1>
        </div>
        {subMode === 'products' ? (
          <button type="button" onClick={handleOpenNewProduct} className={ADMIN_PRIMARY_BTN}>
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        ) : subMode === 'services' ? (
          <button
            type="button"
            onClick={() => {
              setEditingService(EMPTY_SERVICE);
              setIncludesInput(EMPTY_SERVICE.includes.join('\n'));
              setIsNewService(true);
            }}
            className={ADMIN_PRIMARY_BTN}
          >
            <Plus className="w-4 h-4" />
            <span>Add Service</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setEditingPortfolio(EMPTY_PORTFOLIO);
              setIsNewPortfolio(true);
            }}
            className={ADMIN_PRIMARY_BTN}
          >
            <Plus className="w-4 h-4" />
            <span>Add Look</span>
          </button>
        )}
      </div>

      {/* Brand Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex flex-wrap gap-2">
          {(['hellbound', 'draken', 'glasskin'] as BrandId[]).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => {
                setBrandFilter(b);
                if (b !== 'glasskin') setSubMode('products');
              }}
              className={`px-4 py-2 text-xs uppercase tracking-[0.14em] border transition-colors ${
                brandFilter === b
                  ? 'bg-white text-neutral-950 border-white font-bold'
                  : 'border-white/15 text-zinc-400 hover:text-white'
              }`}
            >
              {BRAND_PROFILES[b].shortName} ({products.filter((p) => p.brand === b).length})
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products..."
          className="px-3.5 py-2 bg-[#09090d] border border-white/15 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#c9a24d] w-full sm:w-56"
        />
      </div>

      {/* Glasskin Subtabs */}
      {brandFilter === 'glasskin' && (
        <div className="flex flex-wrap gap-2">
          {([
            { id: 'products', label: `Products (${products.filter((p) => p.brand === 'glasskin').length})` },
            { id: 'services', label: `Makeup Services (${services.length})` },
            { id: 'portfolio', label: `Before & After Portfolio (${portfolio.length})` },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubMode(tab.id)}
              className={`px-3.5 py-1.5 text-xs uppercase tracking-wider border ${
                subMode === tab.id
                  ? 'border-[#c9a24d] text-[#c9a24d] bg-[#c9a24d]/10'
                  : 'border-white/10 text-zinc-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* PRODUCTS GRID */}
      {subMode === 'products' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredProducts.map((product) => {
            const eff = getEffectivePrice(product.priceNpr, product.discountedPriceNpr);
            const hasDiscount = product.discountedPriceNpr > 0 && product.discountedPriceNpr < product.priceNpr;
            return (
              <div key={product.id} className={`${ADMIN_CARD_CLASS} flex flex-col justify-between`}>
                <div className="p-4 flex gap-4">
                  <div className="w-20 h-20 shrink-0 border border-white/10 overflow-hidden bg-black">
                    <ProductArtwork
                      brand={product.brand}
                      imageUrl={product.images[0]}
                      svgVariant={product.svgVariant}
                      alt={product.name}
                      className="w-full h-full"
                      hoverZoom={false}
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-[10px] uppercase tracking-wider text-zinc-500 truncate">
                      {product.category} · {product.images.length} photo(s)
                    </p>
                    <h3 className="text-sm font-semibold text-white line-clamp-2">{product.name}</h3>
                    <div className="flex items-baseline gap-2 tabular-nums">
                      <span className="text-sm font-semibold text-[#c9a24d]">{formatNpr(eff)}</span>
                      {hasDiscount && (
                        <span className="text-xs text-zinc-500 line-through">
                          {formatNpr(product.priceNpr)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-4 py-3 border-t border-white/10 bg-[#08080b] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleToggleAvailable(product)}
                      className={`px-2.5 py-1 text-[10px] uppercase tracking-wider font-semibold border ${
                        product.available
                          ? 'border-emerald-700/60 text-emerald-300 bg-emerald-950/30'
                          : 'border-red-700/60 text-red-300 bg-red-950/30'
                      }`}
                    >
                      {product.available ? 'In Stock' : 'Sold Out'}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleToggleFeatured(product)}
                      className={`px-2.5 py-1 text-[10px] uppercase tracking-wider font-semibold border ${
                        product.featured
                          ? 'border-[#c9a24d]/70 text-[#f4d68c] bg-[#c9a24d]/10'
                          : 'border-white/10 text-zinc-500'
                      }`}
                    >
                      {product.featured ? 'Featured' : 'Standard'}
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEditProduct(product)}
                      className="p-1.5 border border-white/15 hover:border-white text-zinc-300 hover:text-white"
                      aria-label={`Edit ${product.name}`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    {confirmDeleteId === product.id ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          setBusy(true);
                          try {
                            await deleteProduct(product.id);
                            setConfirmDeleteId(null);
                            notify('Product deleted.');
                          } catch (err) {
                            setError(err instanceof Error ? err.message : 'Delete failed.');
                          } finally {
                            setBusy(false);
                          }
                        }}
                        className="px-2.5 py-1 bg-red-700 hover:bg-red-600 text-[10px] font-bold uppercase text-white"
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(product.id)}
                        className="p-1.5 border border-white/10 hover:border-red-700 text-zinc-500 hover:text-red-400"
                        aria-label={`Delete ${product.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SERVICES */}
      {brandFilter === 'glasskin' && subMode === 'services' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((srv) => (
            <div key={srv.id} className={`${ADMIN_CARD_CLASS} p-5 flex flex-col justify-between gap-4`}>
              <div className="space-y-1">
                <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                  {srv.category} · {srv.duration}
                </p>
                <h3 className="text-base font-semibold text-white">{srv.name}</h3>
                <p className="text-xs text-zinc-400 line-clamp-2">{srv.description}</p>
                <p className="text-sm font-semibold text-[#c9a24d] tabular-nums pt-1">
                  {formatNpr(getEffectivePrice(srv.priceNpr, srv.discountedPriceNpr))}
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <span className="text-xs text-zinc-400">
                  {srv.available ? 'Accepting Bookings' : 'Paused'}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const { createdAt: _c, updatedAt: _u, ...rest } = srv;
                      setEditingService(rest);
                      setIncludesInput(srv.includes.join('\n'));
                      setIsNewService(false);
                    }}
                    className="px-3 py-1 border border-white/15 hover:border-white text-xs"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteService(srv.id).then(() => notify('Service deleted.'))}
                    className="p-1.5 border border-white/10 hover:border-red-700 text-zinc-400 hover:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PORTFOLIO */}
      {brandFilter === 'glasskin' && subMode === 'portfolio' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {portfolio.map((item) => (
            <div key={item.id} className={`${ADMIN_CARD_CLASS} p-4 space-y-3`}>
              <div className="grid grid-cols-2 gap-2">
                <div className="aspect-square bg-black border border-white/10 overflow-hidden flex items-center justify-center text-[10px] text-zinc-600">
                  {item.beforeImage ? (
                    <img src={item.beforeImage} alt="Before" className="w-full h-full object-cover" />
                  ) : (
                    <span>No Before</span>
                  )}
                </div>
                <div className="aspect-square bg-black border border-white/10 overflow-hidden flex items-center justify-center text-[10px] text-zinc-600">
                  {item.afterImage ? (
                    <img src={item.afterImage} alt="After" className="w-full h-full object-cover" />
                  ) : (
                    <span>No After</span>
                  )}
                </div>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-zinc-500">{item.category}</p>
                <h3 className="text-sm font-semibold text-white">{item.title}</h3>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    const { createdAt: _c, updatedAt: _u, ...rest } = item;
                    setEditingPortfolio(rest);
                    setIsNewPortfolio(false);
                  }}
                  className="px-3 py-1 border border-white/15 hover:border-white text-xs"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void deletePortfolioItem(item.id).then(() => notify('Portfolio look deleted.'))}
                  className="p-1.5 border border-white/10 hover:border-red-700 text-zinc-400 hover:text-red-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PRODUCT MODAL */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#0d0d11] border border-white/15 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="font-luxury text-2xl text-white">
                {isNewProduct ? 'Add New Product' : 'Edit Product'}
              </h2>
              <button type="button" onClick={() => setEditingProduct(null)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="p-4 border border-dashed border-white/20 bg-[#08080b] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-white">
                    Product Photos
                  </span>
                  <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-zinc-200 text-black text-xs font-bold uppercase tracking-wider">
                    <ImagePlus className="w-3.5 h-3.5" />
                    <span>{uploadingPhoto ? 'Uploading...' : 'Upload Photos'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      disabled={uploadingPhoto}
                      onChange={(e) => void handleUploadProductFiles(e.target.files)}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    placeholder="Or paste image URL..."
                    className={ADMIN_INPUT_CLASS + ' text-xs py-2'}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = imageUrlInput.trim();
                      if (!trimmed) return;
                      setEditingProduct((p) => (p ? { ...p, images: [...p.images, trimmed].slice(0, 10) } : p));
                      setImageUrlInput('');
                    }}
                    className={ADMIN_SECONDARY_BTN}
                  >
                    Add
                  </button>
                </div>

                {editingProduct.images.length > 0 && (
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                    {editingProduct.images.map((url, idx) => (
                      <div key={idx} className="relative aspect-square border border-white/15 overflow-hidden">
                        <img src={url} alt="" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setEditingProduct((p) =>
                              p ? { ...p, images: p.images.filter((_, i) => i !== idx) } : p
                            )
                          }
                          className="absolute top-1 right-1 p-0.5 bg-black/80 text-white hover:text-red-400"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Brand</label>
                  <select
                    value={editingProduct.brand}
                    onChange={(e) => setEditingProduct((p) => (p ? { ...p, brand: e.target.value as BrandId } : p))}
                    className={ADMIN_INPUT_CLASS}
                  >
                    <option value="hellbound">Hell Bound Merchandise</option>
                    <option value="draken">Draken Studio</option>
                    <option value="glasskin">Glasskin Nepal</option>
                  </select>
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Category</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.category}
                    onChange={(e) => setEditingProduct((p) => (p ? { ...p, category: e.target.value } : p))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className={ADMIN_LABEL_CLASS}>Product Name</label>
                <input
                  type="text"
                  required
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct((p) => (p ? { ...p, name: e.target.value } : p))}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Price (NPR)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={editingProduct.priceNpr}
                    onChange={(e) => setEditingProduct((p) => (p ? { ...p, priceNpr: Number(e.target.value) } : p))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Discount Price (NPR, 0 = none)</label>
                  <input
                    type="number"
                    min={0}
                    value={editingProduct.discountedPriceNpr}
                    onChange={(e) =>
                      setEditingProduct((p) => (p ? { ...p, discountedPriceNpr: Number(e.target.value) } : p))
                    }
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Sizes (comma-separated)</label>
                  <input
                    type="text"
                    value={sizesInput}
                    onChange={(e) => setSizesInput(e.target.value)}
                    placeholder="L, XL, XXL"
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Colors (comma-separated)</label>
                  <input
                    type="text"
                    value={colorsInput}
                    onChange={(e) => setColorsInput(e.target.value)}
                    placeholder="Obsidian Black, Bone White"
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className={ADMIN_LABEL_CLASS}>Description</label>
                <textarea
                  rows={3}
                  value={editingProduct.description}
                  onChange={(e) => setEditingProduct((p) => (p ? { ...p, description: e.target.value } : p))}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label className={ADMIN_LABEL_CLASS}>Design Story / Edition Note</label>
                <textarea
                  rows={2}
                  value={editingProduct.story}
                  onChange={(e) => setEditingProduct((p) => (p ? { ...p, story: e.target.value } : p))}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.available}
                    onChange={(e) => setEditingProduct((p) => (p ? { ...p, available: e.target.checked } : p))}
                    className="accent-[#c9a24d]"
                  />
                  <span>In Stock / Available</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProduct.featured}
                    onChange={(e) => setEditingProduct((p) => (p ? { ...p, featured: e.target.checked } : p))}
                    className="accent-[#c9a24d]"
                  />
                  <span>Featured Product</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button type="button" onClick={() => setEditingProduct(null)} className={ADMIN_SECONDARY_BTN}>
                  Cancel
                </button>
                <button type="submit" disabled={busy || uploadingPhoto} className={ADMIN_PRIMARY_BTN}>
                  {busy ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SERVICE MODAL */}
      {editingService && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#0d0d11] border border-white/15 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-luxury text-2xl text-white">
                {isNewService ? 'Add Makeup Service' : 'Edit Makeup Service'}
              </h2>
              <button type="button" onClick={() => setEditingService(null)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  await saveService(
                    { ...editingService, includes: includesInput.split('\n').map((s) => s.trim()).filter(Boolean) },
                    isNewService
                  );
                  setEditingService(null);
                  notify('Service saved.');
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Save failed.');
                } finally {
                  setBusy(false);
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className={ADMIN_LABEL_CLASS}>Service Name</label>
                <input
                  required
                  value={editingService.name}
                  onChange={(e) => setEditingService((s) => (s ? { ...s, name: e.target.value } : s))}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Category</label>
                  <input
                    required
                    value={editingService.category}
                    onChange={(e) => setEditingService((s) => (s ? { ...s, category: e.target.value } : s))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Duration</label>
                  <input
                    required
                    value={editingService.duration}
                    onChange={(e) => setEditingService((s) => (s ? { ...s, duration: e.target.value } : s))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Price (NPR)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={editingService.priceNpr}
                    onChange={(e) => setEditingService((s) => (s ? { ...s, priceNpr: Number(e.target.value) } : s))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Discount Price (NPR)</label>
                  <input
                    type="number"
                    min={0}
                    value={editingService.discountedPriceNpr}
                    onChange={(e) =>
                      setEditingService((s) => (s ? { ...s, discountedPriceNpr: Number(e.target.value) } : s))
                    }
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>
              <div>
                <label className={ADMIN_LABEL_CLASS}>Description</label>
                <textarea
                  rows={2}
                  value={editingService.description}
                  onChange={(e) => setEditingService((s) => (s ? { ...s, description: e.target.value } : s))}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label className={ADMIN_LABEL_CLASS}>Includes (one per line)</label>
                <textarea
                  rows={3}
                  value={includesInput}
                  onChange={(e) => setIncludesInput(e.target.value)}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingService.available}
                  onChange={(e) => setEditingService((s) => (s ? { ...s, available: e.target.checked } : s))}
                  className="accent-[#c9a24d]"
                />
                <span>Accepting Bookings</span>
              </label>
              <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setEditingService(null)} className={ADMIN_SECONDARY_BTN}>
                  Cancel
                </button>
                <button type="submit" disabled={busy} className={ADMIN_PRIMARY_BTN}>
                  Save Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PORTFOLIO MODAL */}
      {editingPortfolio && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#0d0d11] border border-white/15 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-luxury text-2xl text-white">
                {isNewPortfolio ? 'Add Portfolio Look' : 'Edit Portfolio Look'}
              </h2>
              <button type="button" onClick={() => setEditingPortfolio(null)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  await savePortfolioItem(editingPortfolio, isNewPortfolio);
                  setEditingPortfolio(null);
                  notify('Portfolio look saved.');
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Save failed.');
                } finally {
                  setBusy(false);
                }
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Title</label>
                  <input
                    required
                    value={editingPortfolio.title}
                    onChange={(e) => setEditingPortfolio((p) => (p ? { ...p, title: e.target.value } : p))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Category</label>
                  <input
                    required
                    value={editingPortfolio.category}
                    onChange={(e) => setEditingPortfolio((p) => (p ? { ...p, category: e.target.value } : p))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>
              <ImageFieldControl
                label="Before Photo"
                value={editingPortfolio.beforeImage}
                onChange={(url) => setEditingPortfolio((p) => (p ? { ...p, beforeImage: url } : p))}
                category="gallery"
                brand="glasskin"
              />
              <ImageFieldControl
                label="After Photo"
                value={editingPortfolio.afterImage}
                onChange={(url) => setEditingPortfolio((p) => (p ? { ...p, afterImage: url } : p))}
                category="gallery"
                brand="glasskin"
              />
              <div>
                <label className={ADMIN_LABEL_CLASS}>Caption</label>
                <textarea
                  rows={2}
                  value={editingPortfolio.caption}
                  onChange={(e) => setEditingPortfolio((p) => (p ? { ...p, caption: e.target.value } : p))}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setEditingPortfolio(null)} className={ADMIN_SECONDARY_BTN}>
                  Cancel
                </button>
                <button type="submit" disabled={busy} className={ADMIN_PRIMARY_BTN}>
                  Save Look
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
