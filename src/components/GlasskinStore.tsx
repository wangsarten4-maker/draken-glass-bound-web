import { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, MessageCircle, ShoppingBag, Sparkles, X } from 'lucide-react';
import {
  buildBookingWhatsAppUrl,
  formatNpr,
  getEffectivePrice,
} from '../data/brandConfig';
import { useBrandProducts, useStore } from '../context/StoreContext';
import { MakeupService } from '../types/store';
import { BrandHeader } from './BrandHeader';
import { ProductArtwork } from './ProductArtwork';
import { resolveAssetUrl } from '../utils/assetUrl';

type GlasskinSectionTab = 'beauty' | 'zen' | 'makeup';

const BEAUTY_CATEGORIES = ['Skincare', 'Makeup Products', 'Beauty Essentials'];
const ZEN_CATEGORIES = ['Scented Candles', 'Cement Decorative Pots', 'Candle Pots', 'Lifestyle Gifts'];

const GLASSKIN_DEFAULT_HERO = './src/assets/images/glasskin_zen_boutique_hero_1797775517952.jpg';
const LEGACY_GLASSKIN_HEROES = new Set([
  './src/assets/images/door_glasskin_nepal_1797315289770.jpg',
  '/assets/images/door_glasskin_nepal_1797315289770.jpg',
]);

export function GlasskinStore() {
  const { navigate, services, portfolio, addToCart, submitBooking, effectiveSiteConfig } = useStore();
  const allProducts = useBrandProducts('glasskin');
  const brandCfg = effectiveSiteConfig.brands.glasskin;
  const heroImageUrl = useMemo(() => {
    const raw = (brandCfg.heroImage || '').trim();
    if (!raw || LEGACY_GLASSKIN_HEROES.has(raw)) return GLASSKIN_DEFAULT_HERO;
    return raw;
  }, [brandCfg.heroImage]);

  const [activeTab, setActiveTab] = useState<GlasskinSectionTab>('beauty');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [bookingService, setBookingService] = useState<MakeupService | null>(null);
  const [bookingForm, setBookingForm] = useState({
    customerName: '',
    phone: '',
    eventDate: '',
    notes: '',
  });
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingSuccessUrl, setBookingSuccessUrl] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const [beforeAfterSlider, setBeforeAfterSlider] = useState<Record<string, number>>({});

  const visibleProducts = useMemo(() => {
    const base =
      activeTab === 'beauty'
        ? allProducts.filter((p) => BEAUTY_CATEGORIES.includes(p.category) || !ZEN_CATEGORIES.includes(p.category))
        : activeTab === 'zen'
          ? allProducts.filter((p) => ZEN_CATEGORIES.includes(p.category))
          : [];
    if (selectedCategory === 'All') return base;
    return base.filter((p) => p.category === selectedCategory);
  }, [allProducts, activeTab, selectedCategory]);

  const tabCategories = useMemo(() => {
    if (activeTab === 'beauty') return ['All', ...BEAUTY_CATEGORIES];
    if (activeTab === 'zen') return ['All', ...ZEN_CATEGORIES];
    return ['All'];
  }, [activeTab]);

  const handleOpenBooking = (service: MakeupService) => {
    setBookingService(service);
    setBookingSuccessUrl(null);
    setBookingError(null);
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingService) return;
    setBookingError(null);
    setBookingSubmitting(true);
    try {
      await submitBooking({
        brand: 'glasskin',
        serviceId: bookingService.id,
        serviceName: bookingService.name,
        customerName: bookingForm.customerName,
        phone: bookingForm.phone,
        eventDate: bookingForm.eventDate,
        notes: bookingForm.notes,
      });
      const effectivePrice = getEffectivePrice(
        bookingService.priceNpr,
        bookingService.discountedPriceNpr
      );
      const waUrl = buildBookingWhatsAppUrl({
        serviceName: bookingService.name,
        priceNpr: effectivePrice,
        customerName: bookingForm.customerName,
        phone: bookingForm.phone,
        eventDate: bookingForm.eventDate,
        notes: bookingForm.notes,
      });
      setBookingSuccessUrl(waUrl);
      setBookingForm({ customerName: '', phone: '', eventDate: '', notes: '' });
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : 'Unable to send enquiry.');
    } finally {
      setBookingSubmitting(false);
    }
  };

  const switchSection = (tab: GlasskinSectionTab) => {
    setActiveTab(tab);
    setSelectedCategory('All');
    document.getElementById('gk-showcase')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#faf7f1] text-[#221d15] flex flex-col">
      <BrandHeader
        mode="glasskin"
        navLinks={[
          { label: 'Home', onClick: () => navigate('landing') },
          { label: 'Shop', onClick: () => switchSection('beauty'), active: activeTab === 'beauty' },
          { label: 'Collections', onClick: () => switchSection('zen'), active: activeTab === 'zen' },
          { label: 'Makeup Studio', onClick: () => switchSection('makeup'), active: activeTab === 'makeup' },
          { label: 'Community', onClick: () => navigate('community') },
        ]}
      />

      {/* Full-Width Luxury Zen Boutique Hero */}
      <section className="relative w-full min-h-[560px] lg:min-h-[680px] flex items-end lg:items-center overflow-hidden border-b border-[#dfd3bc] bg-[#efe7d8]">
        <img
          src={resolveAssetUrl(heroImageUrl)}
          alt={`${brandCfg.name} luxury Zen boutique`}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#faf7f1]/94 via-[#faf7f1]/72 to-[#faf7f1]/18" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#faf7f1]/85 via-transparent to-transparent lg:from-transparent" />

        <div className="relative z-10 w-full max-w-[1360px] mx-auto px-5 sm:px-10 py-16 lg:py-24">
          <div className="max-w-xl space-y-6">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#8d733e] font-semibold">
              {brandCfg.heroKicker || 'Luxury Zen Boutique · Korean Skincare'}
            </p>
            <h1 className="font-luxury text-5xl sm:text-6xl xl:text-7xl font-medium text-[#221d15] leading-[1.02] text-balance">
              {brandCfg.heroHeadline}
            </h1>
            <p className="text-sm sm:text-base text-[#52493b] max-w-lg leading-relaxed">
              {brandCfg.description}
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => switchSection('beauty')}
                className="px-7 py-3.5 bg-[#221d15] hover:bg-[#372f22] text-[#faf7f1] text-xs font-semibold uppercase tracking-[0.18em] transition-colors whitespace-nowrap shrink-0"
              >
                {brandCfg.heroPrimaryCta || 'Explore Beauty Boutique'}
              </button>
              <button
                type="button"
                onClick={() => switchSection('makeup')}
                className="px-6 py-3.5 border border-[#b89b5e] bg-[#faf7f1]/75 backdrop-blur-sm text-[#221d15] hover:bg-[#efe6d4] text-xs font-semibold uppercase tracking-[0.18em] transition-colors whitespace-nowrap shrink-0"
              >
                {brandCfg.heroSecondaryCta || 'Book Bridal Makeup'}
              </button>
            </div>
            <div className="pt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] uppercase tracking-[0.2em] text-[#73654e]">
              <span>K-Beauty Rituals</span>
              <span aria-hidden="true" className="text-[#b89b5e]">·</span>
              <span>Hand-Poured Zen Candles</span>
              <span aria-hidden="true" className="text-[#b89b5e]">·</span>
              <span>Bridal Atelier</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Segmented Experience: Beauty | Zen Lifestyle | Makeup Services & Portfolio */}
      <section id="gk-showcase" className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-14 space-y-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#e5dece] pb-6">
          <div className="inline-flex flex-wrap items-center gap-1 p-1.5 bg-[#efe9dc] border border-[#dfd5c0]">
            <button
              type="button"
              onClick={() => switchSection('beauty')}
              className={`px-4 py-2.5 text-xs uppercase tracking-[0.14em] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'beauty' ? 'bg-[#faf8f4] text-[#1f241f] shadow-sm' : 'text-[#5b665c] hover:text-[#1f241f]'
              }`}
            >
              Beauty &amp; Cosmetics
            </button>
            <button
              type="button"
              onClick={() => switchSection('zen')}
              className={`px-4 py-2.5 text-xs uppercase tracking-[0.14em] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'zen' ? 'bg-[#faf8f4] text-[#1f241f] shadow-sm' : 'text-[#5b665c] hover:text-[#1f241f]'
              }`}
            >
              Zen Candles &amp; Cement Pots
            </button>
            <button
              type="button"
              onClick={() => switchSection('makeup')}
              className={`px-4 py-2.5 text-xs uppercase tracking-[0.14em] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'makeup' ? 'bg-[#faf8f4] text-[#1f241f] shadow-sm' : 'text-[#5b665c] hover:text-[#1f241f]'
              }`}
            >
              Makeup Services &amp; Portfolio
            </button>
          </div>

          {activeTab !== 'makeup' && (
            <div className="flex flex-wrap items-center gap-2">
              {tabCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 border ${
                    selectedCategory === cat
                      ? 'bg-[#6b7f6e] border-[#6b7f6e] text-white'
                      : 'bg-[#faf8f4] border-[#ded5c3] text-[#4f584f] hover:border-[#b89b5e]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Products Grid for Beauty or Zen */}
        {activeTab !== 'makeup' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {visibleProducts.map((product) => {
              const effective = getEffectivePrice(product.priceNpr, product.discountedPriceNpr);
              const hasDiscount =
                product.discountedPriceNpr > 0 && product.discountedPriceNpr < product.priceNpr;
              const defaultSize =
                product.sizes.find((s) => !['XS', 'S', 'M'].includes(s.trim().toUpperCase())) ||
                'Standard';
              const defaultColor = product.colors[0] || 'Natural';

              return (
                <article
                  key={product.id}
                  className="group flex flex-col gap-4"
                >
                  <button
                    type="button"
                    onClick={() => navigate('product', product.id)}
                    className="block w-full aspect-[4/4.2] bg-[#f1ebe0] relative overflow-hidden text-left"
                  >
                    <ProductArtwork
                      brand="glasskin"
                      imageUrl={product.images[0]}
                      svgVariant={product.svgVariant}
                      alt={product.name}
                      className="w-full h-full"
                    />
                    {!product.available && (
                      <div className="absolute inset-0 bg-[#faf8f4]/75 flex items-center justify-center">
                        <span className="px-4 py-1.5 bg-[#1f241f] text-[#faf8f4] text-xs uppercase tracking-[0.2em]">
                          Sold Out
                        </span>
                      </div>
                    )}
                  </button>

                  <div className="flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-[11px] uppercase tracking-[0.18em] text-[#6b7f6e]">
                        {product.category}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate('product', product.id)}
                        className="text-left block w-full"
                      >
                        <h3 className="font-luxury text-2xl font-medium text-[#1f241f] group-hover:underline underline-offset-4 line-clamp-1">
                          {product.name}
                        </h3>
                      </button>
                      <div className="flex items-baseline gap-2.5 tabular-nums pt-0.5">
                        <span className="text-sm font-semibold text-[#1f241f]">
                          {formatNpr(effective)}
                        </span>
                        {hasDiscount && (
                          <span className="text-xs text-[#8a867c] line-through">
                            {formatNpr(product.priceNpr)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 pt-2 border-t border-[#e8e1d2]">
                      <button
                        type="button"
                        disabled={!product.available}
                        onClick={() =>
                          addToCart({
                            productId: product.id,
                            brand: 'glasskin',
                            name: product.name,
                            image: product.images[0] || '',
                            svgVariant: product.svgVariant,
                            priceNpr: effective,
                            size: defaultSize,
                            color: defaultColor,
                            quantity: 1,
                          })
                        }
                        className="inline-flex items-center gap-2 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#1f241f] hover:text-[#6b7f6e] disabled:opacity-35 transition-colors"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{product.available ? 'Add to Cart' : 'Sold Out'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('product', product.id)}
                        className="text-xs text-[#6b7f6e] hover:text-[#1f241f] underline underline-offset-4"
                      >
                        Select Options
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Professional Makeup Services & Before/After Portfolio */}
        {activeTab === 'makeup' && (
          <div className="space-y-16">
            {/* Services Grid */}
            <div className="space-y-6">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-[#6b7f6e]">
                  Durbar Marg Atelier &amp; On-Location
                </p>
                <h2 className="mt-1 font-luxury text-3xl sm:text-4xl font-semibold text-[#1f241f]">
                  Professional Makeup Services
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {services.map((srv) => {
                  const effective = getEffectivePrice(srv.priceNpr, srv.discountedPriceNpr);
                  const hasDiscount = srv.discountedPriceNpr > 0 && srv.discountedPriceNpr < srv.priceNpr;

                  return (
                    <div
                      key={srv.id}
                      className="bg-[#fdfcf9] border border-[#e2dac8] p-6 sm:p-7 flex flex-col justify-between gap-6"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs text-[#6b7f6e]">
                          <span className="uppercase tracking-[0.16em]">{srv.category}</span>
                          <span>{srv.duration}</span>
                        </div>
                        <h3 className="font-luxury text-2xl sm:text-3xl font-semibold text-[#1f241f]">
                          {srv.name}
                        </h3>
                        <p className="text-sm text-[#576057] leading-relaxed">{srv.description}</p>
                        {srv.includes.length > 0 && (
                          <ul className="pt-2 space-y-1.5 text-xs text-[#434c43]">
                            {srv.includes.map((inc, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="text-[#b89b5e]">—</span>
                                <span>{inc}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="pt-4 border-t border-[#ede6d8] flex flex-wrap items-center justify-between gap-4">
                        <div className="tabular-nums">
                          <span className="text-lg font-semibold text-[#1f241f]">
                            {formatNpr(effective)}
                          </span>
                          {hasDiscount && (
                            <span className="ml-2 text-xs text-[#8a867c] line-through">
                              {formatNpr(srv.priceNpr)}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          disabled={!srv.available}
                          onClick={() => handleOpenBooking(srv)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1f241f] hover:bg-[#313831] disabled:opacity-40 text-[#faf8f4] text-xs font-semibold uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0"
                        >
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{srv.available ? 'Book Enquiry' : 'Fully Booked'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Makeup Portfolio with Before & After Slider */}
            <div className="space-y-6 pt-6 border-t border-[#e5dece]">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-[#6b7f6e]">
                  Bridal &amp; Reception Gallery
                </p>
                <h2 className="mt-1 font-luxury text-3xl sm:text-4xl font-semibold text-[#1f241f]">
                  Before &amp; After Transformation Portfolio
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
                {portfolio.map((item) => {
                  const split = beforeAfterSlider[item.id] ?? 65;
                  return (
                    <article
                      key={item.id}
                      className="bg-[#fdfcf9] border border-[#e2dac8] overflow-hidden flex flex-col"
                    >
                      <div className="relative aspect-[4/3] bg-[#efe9dc] overflow-hidden select-none">
                        {/* After layer */}
                        {item.afterImage ? (
                          <img
                            src={resolveAssetUrl(item.afterImage)}
                            alt={`${item.title} after`}
                            referrerPolicy="no-referrer"
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        ) : (
                          <div className="absolute inset-0 bg-gradient-to-br from-[#f6efe3] via-[#ebe0cc] to-[#dfd0b8] flex flex-col items-center justify-center p-6 text-center">
                            <Sparkles className="w-8 h-8 text-[#b89b5e] mb-2" />
                            <span className="font-luxury text-xl text-[#1f241f]">Luminous After Finish</span>
                            <span className="text-xs text-[#6b7f6e] mt-1">Glass-skin prep &amp; satin complexion</span>
                          </div>
                        )}

                        {/* Before clipped layer */}
                        <div
                          className="absolute inset-y-0 left-0 overflow-hidden border-r-2 border-[#b89b5e]"
                          style={{ width: `${split}%` }}
                        >
                          {item.beforeImage ? (
                            <img
                              src={resolveAssetUrl(item.beforeImage)}
                              alt={`${item.title} before`}
                              referrerPolicy="no-referrer"
                              className="h-full max-w-none object-cover"
                              style={{ width: '100%' }}
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-[#e7e2d8] to-[#d7d0c3] flex flex-col items-center justify-center p-6 text-center">
                              <span className="text-xs uppercase tracking-[0.2em] text-[#576057]">Before Prep</span>
                              <span className="font-luxury text-lg text-[#434c43] mt-1">Bare Skin Canvas</span>
                            </div>
                          )}
                        </div>

                        <div className="absolute top-3 left-3 px-2.5 py-1 bg-[#1f241f]/75 text-[#faf8f4] text-[10px] uppercase tracking-[0.16em]">
                          Before
                        </div>
                        <div className="absolute top-3 right-3 px-2.5 py-1 bg-[#faf8f4]/90 text-[#1f241f] text-[10px] uppercase tracking-[0.16em]">
                          After
                        </div>
                      </div>

                      <div className="px-5 pt-3 pb-5 space-y-3 flex-1 flex flex-col justify-between">
                        <div>
                          <label className="block text-[11px] uppercase tracking-[0.16em] text-[#6b7f6e] mb-1">
                            Compare Transformation ({split}%)
                          </label>
                          <input
                            type="range"
                            min={10}
                            max={90}
                            value={split}
                            onChange={(e) =>
                              setBeforeAfterSlider((prev) => ({
                                ...prev,
                                [item.id]: Number(e.target.value),
                              }))
                            }
                            aria-label={`Before and after comparison for ${item.title}`}
                            className="w-full accent-[#6b7f6e] cursor-pointer"
                          />
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs uppercase tracking-[0.16em] text-[#6b7f6e]">
                            {item.category}
                          </p>
                          <h3 className="font-luxury text-xl font-semibold text-[#1f241f]">
                            {item.title}
                          </h3>
                          <p className="text-xs text-[#576057] leading-relaxed">{item.caption}</p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Zen Sanctuary Story */}
      <section className="border-t border-[#e5dece] bg-[#f4efe5]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 aspect-[4/3] border border-[#dfd5c0] overflow-hidden">
            <img
              src={resolveAssetUrl(brandCfg.manifestoImage || './src/assets/images/glasskin_candle_pot_1797315289591.jpg')}
              alt={`${brandCfg.name} candle pot and skincare`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs uppercase tracking-[0.24em] text-[#6b7f6e]">{brandCfg.manifestoKicker}</p>
            <h2 className="font-luxury text-3xl sm:text-5xl text-[#1f241f] leading-tight text-balance">
              {brandCfg.manifestoHeadline}
            </h2>
            <p className="text-sm sm:text-base text-[#4f584f] leading-relaxed max-w-2xl">
              {brandCfg.manifestoBody}
            </p>
          </div>
        </div>
      </section>

      {/* Dedicated Glasskin Footer */}
      <footer className="border-t border-[#e5dece] bg-[#f0eadf] mt-auto">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 flex flex-col md:flex-row justify-between gap-6 text-xs text-[#4f584f]">
          <div className="space-y-1.5">
            <p className="font-luxury text-2xl font-semibold text-[#1f241f]">{brandCfg.name}</p>
            <p>{brandCfg.location}</p>
            <p>{brandCfg.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a
              href={brandCfg.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#1f241f] underline underline-offset-4"
            >
              Instagram {brandCfg.instagramHandle}
            </a>
            <button
              type="button"
              onClick={() => navigate('community')}
              className="hover:text-[#1f241f] underline underline-offset-4"
            >
              Community
            </button>
            <button
              type="button"
              onClick={() => navigate('landing')}
              className="hover:text-[#1f241f] underline underline-offset-4"
            >
              Switch Brand Door
            </button>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="hover:text-[#1f241f] underline underline-offset-4"
            >
              About Collective
            </button>
          </div>
        </div>
      </footer>

      {/* Booking Enquiry Modal */}
      {bookingService && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#faf8f4] border border-[#d6cbb3] max-w-md w-full p-6 sm:p-8 space-y-5 relative text-[#1f241f]">
            <button
              type="button"
              onClick={() => setBookingService(null)}
              aria-label="Close booking dialog"
              className="absolute top-4 right-4 p-2 text-[#576057] hover:text-[#1f241f]"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#6b7f6e]">Makeup Enquiry</p>
              <h3 className="font-luxury text-2xl font-semibold mt-1">{bookingService.name}</h3>
              <p className="text-xs text-[#576057] mt-1 tabular-nums">
                {formatNpr(getEffectivePrice(bookingService.priceNpr, bookingService.discountedPriceNpr))} ·{' '}
                {bookingService.duration}
              </p>
            </div>

            {bookingSuccessUrl ? (
              <div className="space-y-4 py-2">
                <div className="flex items-start gap-3 p-4 bg-[#e9f0e9] border border-[#c6d6c7] text-[#27402a]">
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold">Enquiry Saved</p>
                    <p className="text-xs mt-1">
                      Your date request has been recorded. Send it on WhatsApp for instant slot confirmation.
                    </p>
                  </div>
                </div>
                <a
                  href={bookingSuccessUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full py-3 bg-[#1f241f] text-[#faf8f4] text-xs font-semibold uppercase tracking-[0.16em]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Confirm on WhatsApp</span>
                </a>
              </div>
            ) : (
              <form onSubmit={handleSubmitBooking} className="space-y-4">
                {bookingError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-2.5">
                    {bookingError}
                  </p>
                )}
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#4f584f] mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={bookingForm.customerName}
                    onChange={(e) => setBookingForm((f) => ({ ...f, customerName: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#d6cbb3] text-sm focus:outline-none focus:border-[#6b7f6e]"
                    placeholder="e.g. Priya Shrestha"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#4f584f] mb-1">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      required
                      minLength={5}
                      maxLength={30}
                      value={bookingForm.phone}
                      onChange={(e) => setBookingForm((f) => ({ ...f, phone: e.target.value }))}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#d6cbb3] text-sm focus:outline-none focus:border-[#6b7f6e]"
                      placeholder="98XXXXXXXX"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#4f584f] mb-1">
                      Event Date
                    </label>
                    <input
                      type="date"
                      required
                      value={bookingForm.eventDate}
                      onChange={(e) => setBookingForm((f) => ({ ...f, eventDate: e.target.value }))}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#d6cbb3] text-sm focus:outline-none focus:border-[#6b7f6e]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-[#4f584f] mb-1">
                    Venue &amp; Look Preferences
                  </label>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    value={bookingForm.notes}
                    onChange={(e) => setBookingForm((f) => ({ ...f, notes: e.target.value }))}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#d6cbb3] text-sm focus:outline-none focus:border-[#6b7f6e]"
                    placeholder="Ceremony timing, outfit colors, or skin preferences..."
                  />
                </div>
                <button
                  type="submit"
                  disabled={bookingSubmitting}
                  className="w-full py-3 bg-[#1f241f] hover:bg-[#313831] disabled:opacity-50 text-[#faf8f4] text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
                >
                  {bookingSubmitting ? 'Submitting...' : 'Submit Booking Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
