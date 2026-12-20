import { useEffect, useState } from 'react';
import {
  Check,
  ExternalLink,
  Eye,
  Menu,
  RotateCcw,
  Save,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { SiteConfig } from '../types/store';
import { AdminActivityLogView } from './admin/AdminActivityLogView';
import { AdminBrandsView } from './admin/AdminBrandsView';
import { AdminCmsSectionView, CmsSectionKey } from './admin/AdminCmsSectionView';
import { AdminCollectionsView } from './admin/AdminCollectionsView';
import { AdminCustomersView } from './admin/AdminCustomersView';
import { AdminCustomizerView } from './admin/AdminCustomizerView';
import { AdminDiscountsView } from './admin/AdminDiscountsView';
import { AdminHomepageView } from './admin/AdminHomepageView';
import { AdminInventoryView } from './admin/AdminInventoryView';
import { AdminLivePreviewView } from './admin/AdminLivePreviewView';
import { AdminLoginPage } from './admin/AdminLoginPage';
import { AdminLookbookView } from './admin/AdminLookbookView';
import { AdminMediaView } from './admin/AdminMediaView';
import { AdminOrdersView } from './admin/AdminOrdersView';
import { AdminOverviewView } from './admin/AdminOverviewView';
import { AdminProductsView } from './admin/AdminProductsView';
import { AdminRevisionsView } from './admin/AdminRevisionsView';
import { AdminSeoView } from './admin/AdminSeoView';
import { AdminSettingsView } from './admin/AdminSettingsView';
import { AdminSidebar } from './admin/AdminSidebar';
import { AdminTextEditorView } from './admin/AdminTextEditorView';
import { SectionActionBar } from './admin/SectionActionBar';
import { AdminNavId } from './admin/adminTypes';

const CMS_SECTION_KEYS: CmsSectionKey[] = [
  'about',
  'decoration',
  'biography',
  'contact',
  'social',
  'announcements',
  'footer',
  'theme',
];

const DRAFT_TABS: AdminNavId[] = [
  'text',
  'homepage',
  'brands',
  'seo',
  'preview',
  ...CMS_SECTION_KEYS,
];

export function AdminDashboard() {
  const {
    authReady,
    user,
    isAdmin,
    navigate,
    signOutUser,
    liveSiteConfig,
    draftSiteConfig,
    hasDraftChanges,
    setPreviewDraftMode,
    setPreviewOverrideConfig,
    saveDraftConfig,
    publishDraftConfig,
    discardDraftConfig,
    orders,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminNavId>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [workingConfig, setWorkingConfig] = useState<SiteConfig>(draftSiteConfig ?? liveSiteConfig);
  const [hasUnsavedLocal, setHasUnsavedLocal] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!hasUnsavedLocal) {
      setWorkingConfig(draftSiteConfig ?? liveSiteConfig);
    }
  }, [draftSiteConfig, liveSiteConfig, hasUnsavedLocal]);

  useEffect(() => {
    return () => {
      setPreviewOverrideConfig(null);
    };
  }, [setPreviewOverrideConfig]);

  const notify = (msg: string) => {
    setErrorMsg(null);
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(null), 4500);
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#060608] text-zinc-400 flex items-center justify-center text-xs uppercase tracking-[0.24em]">
        Verifying Session...
      </div>
    );
  }

  if (!user || !isAdmin) {
    return <AdminLoginPage />;
  }

  const pendingOrderCount = orders.filter((o) => o.status === 'pending').length;

  const handleWorkingChange = (next: SiteConfig) => {
    setWorkingConfig(next);
    setHasUnsavedLocal(true);
  };

  const handleCancelLocal = () => {
    setWorkingConfig(draftSiteConfig ?? liveSiteConfig);
    setHasUnsavedLocal(false);
    notify('Unsaved edits reverted to last saved version.');
  };

  const handleSaveDraft = async (sectionLabel?: string) => {
    setSavingDraft(true);
    setErrorMsg(null);
    try {
      await saveDraftConfig(workingConfig, sectionLabel || activeTab);
      setHasUnsavedLocal(false);
      notify('Draft saved. Preview changes anytime before publishing live.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not save draft.');
    } finally {
      setSavingDraft(false);
    }
  };

  const handleFullPreview = async () => {
    setSavingDraft(true);
    setErrorMsg(null);
    try {
      if (hasUnsavedLocal || !hasDraftChanges) {
        await saveDraftConfig(workingConfig, activeTab);
        setHasUnsavedLocal(false);
      }
      setPreviewOverrideConfig(null);
      setPreviewDraftMode(true);
      navigate('landing');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not enter preview mode.');
    } finally {
      setSavingDraft(false);
    }
  };

  const handlePublish = async (label?: string) => {
    setPublishing(true);
    setErrorMsg(null);
    try {
      await publishDraftConfig(
        hasUnsavedLocal ? workingConfig : draftSiteConfig ?? workingConfig,
        label || `Updated ${activeTab}`
      );
      setHasUnsavedLocal(false);
      notify('Changes published live and saved to Version History.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Publish failed.');
    } finally {
      setPublishing(false);
    }
  };

  const handleDiscard = async () => {
    setSavingDraft(true);
    setErrorMsg(null);
    try {
      await discardDraftConfig();
      setWorkingConfig(liveSiteConfig);
      setHasUnsavedLocal(false);
      notify('Unpublished draft changes discarded.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Discard failed.');
    } finally {
      setSavingDraft(false);
    }
  };

  const showDraftControls = DRAFT_TABS.includes(activeTab) || hasDraftChanges || hasUnsavedLocal;
  const isCmsSection = CMS_SECTION_KEYS.includes(activeTab as CmsSectionKey);

  return (
    <div className="min-h-screen bg-[#060608] text-zinc-100 flex">
      <AdminSidebar
        active={activeTab}
        onSelect={setActiveTab}
        onSignOut={() => void signOutUser()}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
        pendingOrderCount={pendingOrderCount}
        adminEmail={user.email || ''}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility & Draft/Publish Bar */}
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#08080b]/95 px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 border border-white/15 text-zinc-300 hover:text-white"
            >
              <Menu className="w-4 h-4" />
            </button>

            <span className="text-[11px] uppercase tracking-[0.2em] text-zinc-400 truncate hidden sm:inline">
              {hasUnsavedLocal
                ? 'Unsaved Edits'
                : hasDraftChanges
                  ? 'Draft Ready to Publish'
                  : 'Live Synced'}
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto">
            {showDraftControls && (
              <>
                <button
                  type="button"
                  disabled={savingDraft}
                  onClick={() => void handleSaveDraft()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/15 hover:border-white/40 text-xs text-zinc-200 whitespace-nowrap shrink-0"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Save Draft</span>
                </button>

                <button
                  type="button"
                  disabled={savingDraft}
                  onClick={() => void handleFullPreview()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#c9a24d]/50 hover:border-[#c9a24d] text-xs text-[#f4d68c] whitespace-nowrap shrink-0"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Preview Site</span>
                </button>

                {(hasDraftChanges || hasUnsavedLocal) && (
                  <button
                    type="button"
                    disabled={savingDraft}
                    onClick={() => void handleDiscard()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-red-900/60 hover:border-red-600 text-xs text-red-300 whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden md:inline">Discard</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={publishing}
                  onClick={() => void handlePublish()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#c9a24d] hover:bg-[#d8b463] text-[#090807] text-xs font-bold uppercase tracking-wider whitespace-nowrap shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{publishing ? 'Publishing...' : 'Publish Live'}</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                setPreviewDraftMode(false);
                setPreviewOverrideConfig(null);
                navigate('landing');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/15 hover:border-white text-xs text-zinc-300 hover:text-white whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Live Site</span>
            </button>
          </div>
        </header>

        {/* Active View Content */}
        <main className="flex-1 p-4 sm:p-8 max-w-[1440px] w-full mx-auto space-y-5">
          {statusMsg && (
            <div className="p-3.5 border border-emerald-700/60 bg-emerald-950/40 text-emerald-200 text-xs flex items-center gap-2">
              <Check className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{statusMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="p-3.5 border border-red-800/70 bg-red-950/40 text-red-200 text-xs flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0 text-red-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {activeTab === 'overview' && (
            <AdminOverviewView notify={notify} setError={setErrorMsg} onNavigateTab={setActiveTab} />
          )}

          {activeTab === 'preview' && (
            <AdminLivePreviewView
              workingConfig={workingConfig}
              onSave={() => handleSaveDraft('Live Preview')}
              onPublish={() => handlePublish('Full Site Preview')}
              onCancel={handleCancelLocal}
              onOpenFullPreview={handleFullPreview}
              saving={savingDraft}
              publishing={publishing}
              hasUnsaved={hasUnsavedLocal}
            />
          )}

          {isCmsSection && (
            <AdminCmsSectionView
              section={activeTab as CmsSectionKey}
              workingConfig={workingConfig}
              onChange={handleWorkingChange}
              onSave={() => handleSaveDraft(activeTab)}
              onPublish={() => handlePublish(activeTab)}
              onCancel={handleCancelLocal}
              onOpenPreview={() => setActiveTab('preview')}
              saving={savingDraft}
              publishing={publishing}
              hasUnsaved={hasUnsavedLocal}
            />
          )}

          {activeTab === 'products' && <AdminProductsView notify={notify} setError={setErrorMsg} />}
          {activeTab === 'collections' && <AdminCollectionsView notify={notify} setError={setErrorMsg} />}
          {activeTab === 'customizer' && <AdminCustomizerView notify={notify} setError={setErrorMsg} />}
          {activeTab === 'media' && <AdminMediaView notify={notify} setError={setErrorMsg} />}

          {activeTab === 'text' && (
            <div className="space-y-6">
              <SectionActionBar
                kicker="Live Copywriting"
                sectionTitle="All Text & Headings"
                subtitle="Edit navigation labels, hero headlines, CTA buttons, About copy, and footer text."
                saving={savingDraft}
                publishing={publishing}
                hasUnsaved={hasUnsavedLocal}
                onSave={() => handleSaveDraft('text')}
                onPublish={() => handlePublish('text')}
                onCancel={handleCancelLocal}
                onPreview={() => setActiveTab('preview')}
              />
              <AdminTextEditorView
                workingConfig={workingConfig}
                onChange={handleWorkingChange}
                onSaveDraft={() => handleSaveDraft('text')}
                saving={savingDraft}
              />
            </div>
          )}

          {activeTab === 'homepage' && (
            <div className="space-y-6">
              <SectionActionBar
                kicker="Layout & Sections"
                sectionTitle="Homepage Content"
                subtitle="Reorder, show/hide, and customize hero banners and section visibility."
                saving={savingDraft}
                publishing={publishing}
                hasUnsaved={hasUnsavedLocal}
                onSave={() => handleSaveDraft('homepage')}
                onPublish={() => handlePublish('homepage')}
                onCancel={handleCancelLocal}
                onPreview={() => setActiveTab('preview')}
              />
              <AdminHomepageView
                workingConfig={workingConfig}
                onChange={handleWorkingChange}
                onSaveDraft={() => handleSaveDraft('homepage')}
                saving={savingDraft}
              />
            </div>
          )}

          {activeTab === 'orders' && <AdminOrdersView notify={notify} setError={setErrorMsg} />}
          {activeTab === 'customers' && <AdminCustomersView />}
          {activeTab === 'inventory' && <AdminInventoryView notify={notify} setError={setErrorMsg} />}
          {activeTab === 'discounts' && <AdminDiscountsView notify={notify} setError={setErrorMsg} />}
          {activeTab === 'lookbook' && <AdminLookbookView notify={notify} setError={setErrorMsg} />}

          {activeTab === 'brands' && (
            <div className="space-y-6">
              <SectionActionBar
                kicker="Identity & Assets"
                sectionTitle="Brand Settings"
                subtitle="Manage each brand logo, door banner, hero image, description, and contact channels."
                saving={savingDraft}
                publishing={publishing}
                hasUnsaved={hasUnsavedLocal}
                onSave={() => handleSaveDraft('brands')}
                onPublish={() => handlePublish('brands')}
                onCancel={handleCancelLocal}
                onPreview={() => setActiveTab('preview')}
              />
              <AdminBrandsView
                workingConfig={workingConfig}
                onChange={handleWorkingChange}
                onSaveDraft={() => handleSaveDraft('brands')}
                saving={savingDraft}
              />
            </div>
          )}

          {activeTab === 'seo' && (
            <div className="space-y-6">
              <SectionActionBar
                kicker="Search & Social"
                sectionTitle="SEO Settings"
                subtitle="Customize browser titles, meta descriptions, keywords, and social preview images."
                saving={savingDraft}
                publishing={publishing}
                hasUnsaved={hasUnsavedLocal}
                onSave={() => handleSaveDraft('seo')}
                onPublish={() => handlePublish('seo')}
                onCancel={handleCancelLocal}
                onPreview={() => setActiveTab('preview')}
              />
              <AdminSeoView
                workingConfig={workingConfig}
                onChange={handleWorkingChange}
                onSaveDraft={() => handleSaveDraft('seo')}
                saving={savingDraft}
              />
            </div>
          )}

          {activeTab === 'revisions' && <AdminRevisionsView notify={notify} setError={setErrorMsg} />}
          {activeTab === 'activity' && <AdminActivityLogView />}
          {activeTab === 'settings' && <AdminSettingsView notify={notify} setError={setErrorMsg} />}
        </main>
      </div>
    </div>
  );
}
