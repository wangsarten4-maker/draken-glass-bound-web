import { ArrowRight, Instagram, Mail, MapPin, MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandId } from '../types/store';
import { BrandHeader } from './BrandHeader';
import { StoreLocationsMap } from './StoreLocationsMap';
import { resolveAssetUrl } from '../utils/assetUrl';

const BRANDS: BrandId[] = ['hellbound', 'glasskin', 'draken'];

export function AboutPage() {
  const { navigate, effectiveSiteConfig } = useStore();
  const { about, brands, navLabels } = effectiveSiteConfig;

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-neutral-100 flex flex-col">
      <BrandHeader
        mode="about"
        navLinks={[
          { label: 'Three Doors', onClick: () => navigate('landing') },
          { label: brands.hellbound.shortName || 'Hell Bound', onClick: () => navigate('hellbound') },
          { label: brands.glasskin.name || 'Glasskin Nepal', onClick: () => navigate('glasskin') },
          { label: brands.draken.name || 'Draken Studio', onClick: () => navigate('draken') },
          { label: navLabels.about || 'About Us', onClick: () => navigate('about'), active: true },
        ]}
      />

      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-14 space-y-16 flex-1">
        <section className="max-w-3xl space-y-4">
          <p className="text-xs uppercase tracking-[0.26em] text-neutral-400">
            {about.kicker}
          </p>
          <h1 className="font-luxury text-4xl sm:text-6xl text-white leading-tight text-balance">
            {about.headline}
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
            {about.body}
          </p>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {BRANDS.map((id) => {
            const p = brands[id];
            return (
              <article
                key={id}
                className="border border-neutral-800 bg-[#111114] flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden border-b border-neutral-800">
                    <img
                      src={resolveAssetUrl(p.doorImage)}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 space-y-3">
                    <p className="text-xs uppercase tracking-[0.2em] text-neutral-400">
                      {p.tagline}
                    </p>
                    <h2 className="font-luxury text-3xl text-white">{p.name}</h2>
                    <p className="text-sm text-neutral-300 leading-relaxed">{p.description}</p>
                  </div>
                </div>

                <div className="p-6 pt-0 space-y-4">
                  <div className="pt-4 border-t border-neutral-800 space-y-2 text-xs text-neutral-400">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>{p.location}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 shrink-0" />
                      <span>{p.email}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(id)}
                      className="flex-1 py-2.5 px-4 bg-white text-neutral-950 hover:bg-neutral-200 text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <span>{p.buttonLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <a
                      href={p.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${p.name} Instagram`}
                      className="p-2.5 border border-neutral-700 hover:border-white text-neutral-200"
                    >
                      <Instagram className="w-4 h-4" />
                    </a>
                    <a
                      href={`https://wa.me/${p.whatsappNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${p.name} WhatsApp`}
                      className="p-2.5 border border-neutral-700 hover:border-white text-neutral-200"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        <section id="studio-locator" className="space-y-4">
          <StoreLocationsMap />
        </section>
      </main>
    </div>
  );
}
