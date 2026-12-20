import { SiteConfig } from '../../types/store';
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
} from './adminTypes';
import { ImageFieldControl } from './ImageFieldControl';
import { SectionActionBar } from './SectionActionBar';

export type CmsSectionKey =
  | 'about'
  | 'decoration'
  | 'biography'
  | 'contact'
  | 'social'
  | 'announcements'
  | 'footer'
  | 'theme';

interface AdminCmsSectionViewProps {
  section: CmsSectionKey;
  workingConfig: SiteConfig;
  onChange: (next: SiteConfig) => void;
  onSave: () => Promise<void>;
  onPublish: () => Promise<void>;
  onCancel: () => void;
  onOpenPreview: () => void;
  saving: boolean;
  publishing: boolean;
  hasUnsaved: boolean;
}

const DISPLAY_FONTS = [
  'Cormorant Garamond',
  'Playfair Display',
  'Cinzel',
  'Barlow Condensed',
  'Oswald',
];

const BODY_FONTS = [
  'Plus Jakarta Sans',
  'Inter',
  'DM Sans',
];

const BIKER_FONTS = [
  'Barlow Condensed',
  'Oswald',
  'Cinzel',
];

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className={ADMIN_LABEL_CLASS}>{label}</label>
      <div className="flex items-center gap-2.5">
        <input
          type="color"
          value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : '#c9a24d'}
          onChange={(e) => onChange(e.target.value)}
          className="w-11 h-[42px] bg-[#09090d] border border-white/15 p-1 cursor-pointer shrink-0"
        />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#c9a24d"
          className={ADMIN_INPUT_CLASS + ' font-mono text-xs'}
        />
      </div>
    </div>
  );
}

export function AdminCmsSectionView({
  section,
  workingConfig,
  onChange,
  onSave,
  onPublish,
  onCancel,
  onOpenPreview,
  saving,
  publishing,
  hasUnsaved,
}: AdminCmsSectionViewProps) {
  const meta: Record<CmsSectionKey, { kicker: string; title: string; subtitle: string }> = {
    about: {
      kicker: 'Editorial & Story',
      title: 'About Us',
      subtitle: 'Control the About Us headline, intro kicker, brand collective description, and main header identity.',
    },
    decoration: {
      kicker: 'Atmosphere & Motifs',
      title: 'Website Decoration',
      subtitle: 'Customize decorative words, divider symbols, border elegance, hero badges, and sakura petal animations.',
    },
    biography: {
      kicker: 'Heritage & Leadership',
      title: 'Website Biography',
      subtitle: 'Edit your founder biography, founding year, mission, vision, and studio portrait.',
    },
    contact: {
      kicker: 'Direct Reach',
      title: 'Contact Details',
      subtitle: 'Manage phone, WhatsApp order number, contact email, studio address, and business hours.',
    },
    social: {
      kicker: 'Social Channels',
      title: 'Social Media',
      subtitle: 'Update Instagram, Facebook, TikTok, YouTube, Pinterest, and email links across footers and About Us.',
    },
    announcements: {
      kicker: 'Promotions & Notices',
      title: 'Announcements',
      subtitle: 'Display a customizable announcement bar at the top of the storefront with link and custom colors.',
    },
    footer: {
      kicker: 'Global Chrome & Labels',
      title: 'Footer & Navigation',
      subtitle: 'Rename navigation links, button labels, website name, global logo, and footer copyright text.',
    },
    theme: {
      kicker: 'Visual Identity System',
      title: 'Theme Customization',
      subtitle: 'Select typography fonts, primary gold/accent color, surface backgrounds, borders, and text colors.',
    },
  };

  const info = meta[section];

  return (
    <div className="space-y-6">
      <SectionActionBar
        kicker={info.kicker}
        sectionTitle={info.title}
        subtitle={info.subtitle}
        saving={saving}
        publishing={publishing}
        hasUnsaved={hasUnsaved}
        onSave={onSave}
        onPublish={onPublish}
        onCancel={onCancel}
        onPreview={onOpenPreview}
      />

      {section === 'about' && (
        <div className={`${ADMIN_CARD_CLASS} p-6 space-y-5`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={ADMIN_LABEL_CLASS}>Section Kicker</label>
              <input
                value={workingConfig.about.kicker}
                onChange={(e) =>
                  onChange({
                    ...workingConfig,
                    about: { ...workingConfig.about, kicker: e.target.value },
                  })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Main Headline</label>
              <input
                value={workingConfig.about.headline}
                onChange={(e) =>
                  onChange({
                    ...workingConfig,
                    about: { ...workingConfig.about, headline: e.target.value },
                  })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>
          <div>
            <label className={ADMIN_LABEL_CLASS}>About Body Description</label>
            <textarea
              rows={5}
              value={workingConfig.about.body}
              onChange={(e) =>
                onChange({
                  ...workingConfig,
                  about: { ...workingConfig.about, body: e.target.value },
                })
              }
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>
      )}

      {section === 'decoration' && (
        <div className={`${ADMIN_CARD_CLASS} p-6 space-y-5`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={ADMIN_LABEL_CLASS}>Hero Decorative Badge Text</label>
              <input
                value={workingConfig.decoration.heroBadgeText}
                onChange={(e) =>
                  onChange({
                    ...workingConfig,
                    decoration: { ...workingConfig.decoration, heroBadgeText: e.target.value },
                  })
                }
                placeholder="Crafted in Kathmandu & Lalitpur"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Divider Symbol</label>
              <input
                value={workingConfig.decoration.dividerSymbol}
                onChange={(e) =>
                  onChange({
                    ...workingConfig,
                    decoration: { ...workingConfig.decoration, dividerSymbol: e.target.value },
                  })
                }
                placeholder="·  /  ✦  /  —"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label className={ADMIN_LABEL_CLASS}>Decorative Words / Tagline Strip</label>
            <input
              value={workingConfig.decoration.decorativeWords}
              onChange={(e) =>
                onChange({
                  ...workingConfig,
                  decoration: { ...workingConfig.decoration, decorativeWords: e.target.value },
                })
              }
              placeholder="Heritage · Craft · Legend · Luxury"
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label className={ADMIN_LABEL_CLASS}>Footer Decorative Tagline</label>
            <input
              value={workingConfig.decoration.footerTagline}
              onChange={(e) =>
                onChange({
                  ...workingConfig,
                  decoration: { ...workingConfig.decoration, footerTagline: e.target.value },
                })
              }
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div>
              <label className={ADMIN_LABEL_CLASS}>Architectural Frame / Border Style</label>
              <select
                value={workingConfig.decoration.borderStyle}
                onChange={(e) =>
                  onChange({
                    ...workingConfig,
                    decoration: {
                      ...workingConfig.decoration,
                      borderStyle: e.target.value as 'subtle' | 'gold' | 'none',
                    },
                  })
                }
                className={ADMIN_INPUT_CLASS}
              >
                <option value="gold">Antique Gold Frame</option>
                <option value="subtle">Subtle Hairline</option>
                <option value="none">Minimal Borderless</option>
              </select>
            </div>

            <label className="flex items-center gap-3 pt-6 cursor-pointer text-sm text-zinc-200">
              <input
                type="checkbox"
                checked={workingConfig.decoration.showSakura}
                onChange={(e) =>
                  onChange({
                    ...workingConfig,
                    decoration: { ...workingConfig.decoration, showSakura: e.target.checked },
                  })
                }
                className="accent-[#c9a24d] w-4 h-4"
              />
              <span>Show Drifting Sakura Petals (Draken Studio)</span>
            </label>
          </div>
        </div>
      )}

      {section === 'biography' && (
        <div className={`${ADMIN_CARD_CLASS} p-6 space-y-5`}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={ADMIN_LABEL_CLASS}>Biography Title</label>
              <input
                value={workingConfig.biography.title}
                onChange={(e) =>
                  onChange({
                    ...workingConfig,
                    biography: { ...workingConfig.biography, title: e.target.value },
                  })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Founder / Brand Leader</label>
              <input
                value={workingConfig.biography.founderName}
                onChange={(e) =>
                  onChange({
                    ...workingConfig,
                    biography: { ...workingConfig.biography, founderName: e.target.value },
                  })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Founded Year</label>
              <input
                value={workingConfig.biography.foundedYear}
                onChange={(e) =>
                  onChange({
                    ...workingConfig,
                    biography: { ...workingConfig.biography, foundedYear: e.target.value },
                  })
                }
                placeholder="2024"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label className={ADMIN_LABEL_CLASS}>Role / Title</label>
            <input
              value={workingConfig.biography.founderRole}
              onChange={(e) =>
                onChange({
                  ...workingConfig,
                  biography: { ...workingConfig.biography, founderRole: e.target.value },
                })
              }
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label className={ADMIN_LABEL_CLASS}>Brand Story &amp; Biography</label>
            <textarea
              rows={4}
              value={workingConfig.biography.story}
              onChange={(e) =>
                onChange({
                  ...workingConfig,
                  biography: { ...workingConfig.biography, story: e.target.value },
                })
              }
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={ADMIN_LABEL_CLASS}>Mission Statement</label>
              <textarea
                rows={3}
                value={workingConfig.biography.mission}
                onChange={(e) =>
                  onChange({
                    ...workingConfig,
                    biography: { ...workingConfig.biography, mission: e.target.value },
                  })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Vision Statement</label>
              <textarea
                rows={3}
                value={workingConfig.biography.vision}
                onChange={(e) =>
                  onChange({
                    ...workingConfig,
                    biography: { ...workingConfig.biography, vision: e.target.value },
                  })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <ImageFieldControl
            label="Biography / Studio Portrait Image"
            value={workingConfig.biography.portraitUrl}
            onChange={(url) =>
              onChange({
                ...workingConfig,
                biography: { ...workingConfig.biography, portraitUrl: url },
              })
            }
            category="gallery"
            brand="collective"
          />
        </div>
      )}

      {section === 'contact' && (
        <div className={`${ADMIN_CARD_CLASS} p-6 space-y-5`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={ADMIN_LABEL_CLASS}>Primary Phone Number</label>
              <input
                value={workingConfig.contact.phone}
                onChange={(e) =>
                  onChange({
                    ...workingConfig,
                    contact: { ...workingConfig.contact, phone: e.target.value },
                  })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>WhatsApp Number (digits only)</label>
              <input
                value={workingConfig.contact.whatsappNumber}
                onChange={(e) =>
                  onChange({
                    ...workingConfig,
                    contact: {
                      ...workingConfig.contact,
                      whatsappNumber: e.target.value.replace(/[^0-9]/g, ''),
                    },
                  })
                }
                className={ADMIN_INPUT_CLASS + ' font-mono'}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Public Contact Email</label>
              <input
                type="email"
                value={workingConfig.contact.email}
                onChange={(e) =>
                  onChange({
                    ...workingConfig,
                    contactEmail: e.target.value,
                    contact: { ...workingConfig.contact, email: e.target.value },
                  })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Business Hours</label>
              <input
                value={workingConfig.contact.businessHours}
                onChange={(e) =>
                  onChange({
                    ...workingConfig,
                    contact: { ...workingConfig.contact, businessHours: e.target.value },
                  })
                }
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label className={ADMIN_LABEL_CLASS}>Studio Address</label>
            <input
              value={workingConfig.contact.address}
              onChange={(e) =>
                onChange({
                  ...workingConfig,
                  contact: { ...workingConfig.contact, address: e.target.value },
                })
              }
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div>
            <label className={ADMIN_LABEL_CLASS}>Location / Delivery Note</label>
            <input
              value={workingConfig.contact.mapNote}
              onChange={(e) =>
                onChange({
                  ...workingConfig,
                  contact: { ...workingConfig.contact, mapNote: e.target.value },
                })
              }
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>
      )}

      {section === 'social' && (
        <div className={`${ADMIN_CARD_CLASS} p-6 space-y-5`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(
              [
                ['instagram', 'Instagram URL'],
                ['facebook', 'Facebook URL'],
                ['tiktok', 'TikTok URL'],
                ['youtube', 'YouTube URL'],
                ['pinterest', 'Pinterest URL'],
                ['email', 'Direct Email'],
              ] as const
            ).map(([key, label]) => (
              <div key={key}>
                <label className={ADMIN_LABEL_CLASS}>{label}</label>
                <input
                  value={workingConfig.social[key]}
                  onChange={(e) =>
                    onChange({
                      ...workingConfig,
                      social: { ...workingConfig.social, [key]: e.target.value },
                    })
                  }
                  placeholder={key === 'email' ? 'hello@brand.com' : 'https://...'}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'announcements' && (
        <div className={`${ADMIN_CARD_CLASS} p-6 space-y-5`}>
          {/* Live banner preview */}
          <div
            className="px-4 py-2.5 text-center text-[11px] uppercase tracking-[0.18em] border border-white/10"
            style={{
              backgroundColor: workingConfig.announcement.bgHex || '#111114',
              color: workingConfig.announcement.textHex || '#f3ebd7',
            }}
          >
            <span>{workingConfig.announcement.text || 'Preview announcement text here'}</span>
            {workingConfig.announcement.linkLabel && workingConfig.announcement.linkUrl && (
              <span className="ml-3 underline underline-offset-4">
                {workingConfig.announcement.linkLabel}
              </span>
            )}
          </div>

          <label className="inline-flex items-center gap-3 text-sm text-zinc-200 cursor-pointer">
            <input
              type="checkbox"
              checked={workingConfig.announcement.enabled}
              onChange={(e) =>
                onChange({
                  ...workingConfig,
                  promoBannerEnabled: e.target.checked,
                  announcement: { ...workingConfig.announcement, enabled: e.target.checked },
                })
              }
              className="accent-[#c9a24d] w-4 h-4"
            />
            <span>Enable Announcement Bar on Storefront</span>
          </label>

          <div>
            <label className={ADMIN_LABEL_CLASS}>Announcement Message</label>
            <input
              value={workingConfig.announcement.text}
              onChange={(e) =>
                onChange({
                  ...workingConfig,
                  promoBannerText: e.target.value,
                  announcement: { ...workingConfig.announcement, text: e.target.value },
                })
              }
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={ADMIN_LABEL_CLASS}>Optional Link Label</label>
              <input
                value={workingConfig.announcement.linkLabel}
                onChange={(e) =>
                  onChange({
                    ...workingConfig,
                    announcement: { ...workingConfig.announcement, linkLabel: e.target.value },
                  })
                }
                placeholder="Shop Drop"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Optional Link URL (e.g. #/hellbound)</label>
              <input
                value={workingConfig.announcement.linkUrl}
                onChange={(e) =>
                  onChange({
                    ...workingConfig,
                    announcement: { ...workingConfig.announcement, linkUrl: e.target.value },
                  })
                }
                placeholder="#/hellbound"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ColorField
              label="Banner Background Color"
              value={workingConfig.announcement.bgHex}
              onChange={(bgHex) =>
                onChange({
                  ...workingConfig,
                  announcement: { ...workingConfig.announcement, bgHex },
                })
              }
            />
            <ColorField
              label="Banner Text Color"
              value={workingConfig.announcement.textHex}
              onChange={(textHex) =>
                onChange({
                  ...workingConfig,
                  announcement: { ...workingConfig.announcement, textHex },
                })
              }
            />
          </div>
        </div>
      )}

      {section === 'footer' && (
        <div className="space-y-6">
          <div className={`${ADMIN_CARD_CLASS} p-6 space-y-5`}>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a24d]">
              Website Name, Logo &amp; Footer Copy
            </h2>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Website / Collective Name</label>
              <input
                value={workingConfig.collectiveName}
                onChange={(e) => onChange({ ...workingConfig, collectiveName: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <ImageFieldControl
              label="Global Website Logo (optional fallback)"
              value={workingConfig.siteLogoUrl || ''}
              onChange={(url) => onChange({ ...workingConfig, siteLogoUrl: url })}
              category="logo"
              brand="collective"
              previewAspect="aspect-[16/9]"
            />
            <div>
              <label className={ADMIN_LABEL_CLASS}>Footer Copyright &amp; Info Text</label>
              <input
                value={workingConfig.footerNote}
                onChange={(e) => onChange({ ...workingConfig, footerNote: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div className={`${ADMIN_CARD_CLASS} p-6 space-y-5`}>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a24d]">
              Navigation Menu Names
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {(
                [
                  ['home', 'Home'],
                  ['shop', 'Shop'],
                  ['about', 'About'],
                  ['account', 'Account'],
                  ['cart', 'Cart'],
                  ['admin', 'Admin'],
                  ['culture', 'Culture'],
                  ['mythology', 'Mythology'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className={ADMIN_LABEL_CLASS}>{label}</label>
                  <input
                    value={workingConfig.navLabels[key] || ''}
                    onChange={(e) =>
                      onChange({
                        ...workingConfig,
                        navLabels: { ...workingConfig.navLabels, [key]: e.target.value },
                      })
                    }
                    className={ADMIN_INPUT_CLASS + ' text-xs'}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className={`${ADMIN_CARD_CLASS} p-6 space-y-5`}>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a24d]">
              Global Button Labels
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {(
                [
                  ['enterStore', 'Enter Store Button'],
                  ['shopNow', 'Shop Now Button'],
                  ['viewProduct', 'View Product Button'],
                  ['addToCart', 'Add to Cart Button'],
                  ['bookService', 'Book Service Button'],
                  ['whatsappConcierge', 'WhatsApp Concierge'],
                  ['exploreStory', 'Explore Story'],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className={ADMIN_LABEL_CLASS}>{label}</label>
                  <input
                    value={workingConfig.buttonLabels[key]}
                    onChange={(e) =>
                      onChange({
                        ...workingConfig,
                        buttonLabels: { ...workingConfig.buttonLabels, [key]: e.target.value },
                      })
                    }
                    className={ADMIN_INPUT_CLASS + ' text-xs'}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {section === 'theme' && (
        <div className={`${ADMIN_CARD_CLASS} p-6 space-y-6`}>
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a24d] mb-4">
              Typography &amp; Fonts
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={ADMIN_LABEL_CLASS}>Luxury Display Font</label>
                <select
                  value={workingConfig.theme.displayFont}
                  onChange={(e) =>
                    onChange({
                      ...workingConfig,
                      theme: { ...workingConfig.theme, displayFont: e.target.value },
                    })
                  }
                  className={ADMIN_INPUT_CLASS}
                >
                  {DISPLAY_FONTS.map((font) => (
                    <option key={font} value={font}>
                      {font}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={ADMIN_LABEL_CLASS}>Body Text Font</label>
                <select
                  value={workingConfig.theme.bodyFont}
                  onChange={(e) =>
                    onChange({
                      ...workingConfig,
                      theme: { ...workingConfig.theme, bodyFont: e.target.value },
                    })
                  }
                  className={ADMIN_INPUT_CLASS}
                >
                  {BODY_FONTS.map((font) => (
                    <option key={font} value={font}>
                      {font}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={ADMIN_LABEL_CLASS}>Industrial / Biker Font</label>
                <select
                  value={workingConfig.theme.bikerFont}
                  onChange={(e) =>
                    onChange({
                      ...workingConfig,
                      theme: { ...workingConfig.theme, bikerFont: e.target.value },
                    })
                  }
                  className={ADMIN_INPUT_CLASS}
                >
                  {BIKER_FONTS.map((font) => (
                    <option key={font} value={font}>
                      {font}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a24d] mb-4">
              Global Colors &amp; Surfaces
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <ColorField
                label="Primary Accent Color"
                value={workingConfig.theme.primaryAccentHex}
                onChange={(primaryAccentHex) =>
                  onChange({
                    ...workingConfig,
                    theme: { ...workingConfig.theme, primaryAccentHex },
                  })
                }
              />
              <ColorField
                label="Base Background"
                value={workingConfig.theme.surfaceBgHex}
                onChange={(surfaceBgHex) =>
                  onChange({
                    ...workingConfig,
                    theme: { ...workingConfig.theme, surfaceBgHex },
                  })
                }
              />
              <ColorField
                label="Section Background"
                value={workingConfig.theme.sectionBgHex}
                onChange={(sectionBgHex) =>
                  onChange({
                    ...workingConfig,
                    theme: { ...workingConfig.theme, sectionBgHex },
                  })
                }
              />
              <ColorField
                label="Primary Text Color"
                value={workingConfig.theme.textHex}
                onChange={(textHex) =>
                  onChange({
                    ...workingConfig,
                    theme: { ...workingConfig.theme, textHex },
                  })
                }
              />
              <ColorField
                label="Border Accent Color"
                value={workingConfig.theme.borderHex}
                onChange={(borderHex) =>
                  onChange({
                    ...workingConfig,
                    theme: { ...workingConfig.theme, borderHex },
                  })
                }
              />
            </div>
          </div>

          {/* Live Typography Swatch */}
          <div
            className="p-6 border space-y-2"
            style={{
              backgroundColor: workingConfig.theme.sectionBgHex,
              borderColor: workingConfig.theme.borderHex,
              color: workingConfig.theme.textHex,
            }}
          >
            <p
              className="text-[11px] uppercase tracking-[0.26em]"
              style={{ color: workingConfig.theme.primaryAccentHex }}
            >
              {workingConfig.decoration.heroBadgeText || 'Live Style Preview'}
            </p>
            <p
              className="text-3xl sm:text-4xl"
              style={{ fontFamily: `'${workingConfig.theme.displayFont}', Georgia, serif` }}
            >
              {workingConfig.collectiveName}
            </p>
            <p
              className="text-sm opacity-80 max-w-xl"
              style={{ fontFamily: `'${workingConfig.theme.bodyFont}', system-ui, sans-serif` }}
            >
              {workingConfig.about.headline}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
