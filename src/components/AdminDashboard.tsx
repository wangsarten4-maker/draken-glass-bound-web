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
import { AdminBrandsView } from './admin/AdminBrandsView';
import { AdminCollectionsView } from './admin/AdminCollectionsView';
import { AdminCustomersView } from './admin/AdminCustomersView';
import { AdminCustomizerView } from './admin/AdminCustomizerView';
import { AdminDiscountsView } from './admin/AdminDiscountsView';
import { AdminHomepageView } from './admin/AdminHomepageView';
import { AdminInventoryView } from './admin/AdminInventoryView';
import { AdminLoginPage } from './admin/AdminLoginPage';
import { AdminLookbookView } from './admin/AdminLookbookView';
import { AdminMediaView } from './admin/AdminMediaView';
import { AdminOrdersView } from './admin/AdminOrdersView';
import { AdminOverviewView } from './admin/AdminOverviewView';
import { AdminProductsView } from './admin/AdminProductsView';
import { AdminSeoView } from './admin/AdminSeoView';
import { AdminSettingsView } from './admin/AdminSettingsView';
import { AdminSidebar } from './admin/AdminSidebar';
import { AdminTextEditorView } from './admin/AdminTextEditorView';
import { AdminNavId } from './admin/adminTypes';

const DRAFT_TABS: AdminNavId[] = ['text', 'homepage', 'brands', 'seo'];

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

  const notify = (msg: string) => {
    setErrorMsg(null);
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(null), 4000);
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

  const handleSaveDraft = async () => {
    setSavingDraft(true);
    setErrorMsg(null);
    try {
      await saveDraftConfig(workingConfig);
      setHasUnsavedLocal(false);
      notify('Draft saved. Preview changes before publishing live.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not save draft.');
    } finally {
      setSavingDraft(false);
    }
  };

  const handlePreview = async () => {
    setSavingDraft(true);
    setErrorMsg(null);
    try {
      if (hasUnsavedLocal || !hasDraftChanges) {
        await saveDraftConfig(workingConfig);
        setHasUnsavedLocal(false);
      }
      setPreviewDraftMode(true);
      navigate('landing');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not enter preview mode.');
    } finally {
      setSavingDraft(false);
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    setErrorMsg(null);
    try {
      await publishDraftConfig(hasUnsavedLocal ? workingConfig : draftSiteConfig ?? workingConfig);
      setHasUnsavedLocal(false);
      notify('Changes published live to the storefront.');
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
                  onClick={() => void handlePreview()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-[#c9a24d]/50 hover:border-[#c9a24d] text-xs text-[#f4d68c] whitespace-nowrap shrink-0"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Preview</span>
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
          {activeTab === 'products' && <AdminProductsView notify={notify} setError={setErrorMsg} />}
          {activeTab === 'collections' && <AdminCollectionsView notify={notify} setError={setErrorMsg} />}
          {activeTab === 'customizer' && <AdminCustomizerView notify={notify} setError={setErrorMsg} />}
          {activeTab === 'media' && <AdminMediaView notify={notify} setError={setErrorMsg} />}
          {activeTab === 'text' && (
            <AdminTextEditorView
              workingConfig={workingConfig}
              onChange={handleWorkingChange}
              onSaveDraft={handleSaveDraft}
              saving={savingDraft}
            />
          )}
          {activeTab === 'homepage' && (
            <AdminHomepageView
              workingConfig={workingConfig}
              onChange={handleWorkingChange}
              onSaveDraft={handleSaveDraft}
              saving={savingDraft}
            />
          )}
          {activeTab === 'orders' && <AdminOrdersView notify={notify} setError={setErrorMsg} />}
          {activeTab === 'customers' && <AdminCustomersView />}
          {activeTab === 'inventory' && <AdminInventoryView notify={notify} setError={setErrorMsg} />}
          {activeTab === 'discounts' && <AdminDiscountsView notify={notify} setError={setErrorMsg} />}
          {activeTab === 'lookbook' && <AdminLookbookView notify={notify} setError={setErrorMsg} />}
          {activeTab === 'brands' && (
            <AdminBrandsView
              workingConfig={workingConfig}
              onChange={handleWorkingChange}
              onSaveDraft={handleSaveDraft}
              saving={savingDraft}
            />
          )}
          {activeTab === 'seo' && (
            <AdminSeoView
              workingConfig={workingConfig}
              onChange={handleWorkingChange}
              onSaveDraft={handleSaveDraft}
              saving={savingDraft}
            />
          )}
          {activeTab === 'settings' && <AdminSettingsView notify={notify} setError={setErrorMsg} />}
        </main>
      </div>
    </div>
  );
}
