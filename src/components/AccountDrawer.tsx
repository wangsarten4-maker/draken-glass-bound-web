import { useState } from 'react';
import { Heart, Lock, LogOut, MessageSquare, ShieldCheck, User as UserIcon, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function AccountDrawer() {
  const {
    accountOpen,
    setAccountOpen,
    user,
    isAdmin,
    signInWithGoogle,
    signOutUser,
    wishlistIds,
    setWishlistOpen,
    navigate,
  } = useStore();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!accountOpen) return null;

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/unauthorized-domain') {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        setError(
          `The domain "${host}" is not authorized for Google sign-in yet. Add "${host}" in Firebase Console → Authentication → Settings → Authorized domains, then try again.`
        );
      } else if (code === 'auth/popup-closed-by-user') {
        setError('Sign-in popup was closed before completing.');
      } else {
        setError(err instanceof Error ? err.message : 'Unable to sign in right now.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    setError(null);
    try {
      await signOutUser();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign out right now.');
    } finally {
      setBusy(false);
    }
  };

  const initials = (user?.displayName || user?.email || 'G')
    .trim()
    .slice(0, 2)
    .toUpperCase();

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Customer Account"
      onClick={() => setAccountOpen(false)}
    >
      <div
        className="w-full max-w-md h-full bg-[#0c0b0d] border-l border-zinc-800 text-zinc-100 flex flex-col justify-between p-6 sm:p-8 overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-8">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-5">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#c9a24d]">
                Account
              </p>
              <h2 className="font-luxury text-2xl text-white mt-0.5">
                {user ? 'Member Profile' : 'Sign In'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setAccountOpen(false)}
              aria-label="Close account panel"
              className="p-2 text-zinc-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div className="p-3.5 border border-red-800/80 bg-red-950/40 text-red-200 text-xs leading-relaxed">
              {error}
            </div>
          )}

          {user ? (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Customer avatar'}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-full object-cover border border-[#c9a24d]/40"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-zinc-900 border border-[#c9a24d]/40 flex items-center justify-center text-sm font-semibold text-[#c9a24d]">
                    {initials}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-base font-medium text-white truncate">
                    {user.displayName || 'Collective Member'}
                  </p>
                  <p className="text-xs text-zinc-400 truncate">{user.email}</p>
                  {user.emailVerified && (
                    <span className="inline-flex items-center gap-1 mt-1 text-[11px] text-emerald-400">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Verified Account</span>
                    </span>
                  )}
                </div>
              </div>

              <div className="divide-y divide-zinc-800/80 border-t border-b border-zinc-800/80">
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    setWishlistOpen(true);
                  }}
                  className="w-full py-4 flex items-center justify-between text-sm text-zinc-200 hover:text-white transition-colors"
                >
                  <span className="inline-flex items-center gap-3">
                    <Heart className="w-4 h-4 text-[#c9a24d]" />
                    <span>Saved Wishlist</span>
                  </span>
                  <span className="text-xs text-zinc-400 tabular-nums">{wishlistIds.length}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    navigate('community');
                  }}
                  className="w-full py-4 flex items-center justify-between text-sm text-zinc-200 hover:text-white transition-colors"
                >
                  <span className="inline-flex items-center gap-3">
                    <MessageSquare className="w-4 h-4 text-[#c9a24d]" />
                    <span>Community Board</span>
                  </span>
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      navigate('admin');
                    }}
                    className="w-full py-4 flex items-center justify-between text-sm text-[#f0d592] hover:text-white transition-colors"
                  >
                    <span className="inline-flex items-center gap-3">
                      <Lock className="w-4 h-4" />
                      <span>Open Admin Dashboard</span>
                    </span>
                  </button>
                )}
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleSignOut}
                className="w-full py-3.5 border border-zinc-700 hover:border-zinc-400 text-zinc-200 text-xs uppercase tracking-[0.18em] inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                <LogOut className="w-4 h-4" />
                <span>{busy ? 'Signing out...' : 'Sign Out'}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="p-5 bg-zinc-950 border border-zinc-800/80 space-y-2">
                <div className="flex items-center gap-2.5 text-zinc-200 text-sm font-medium">
                  <UserIcon className="w-4 h-4 text-[#c9a24d]" />
                  <span>Join the Three Doors Collective</span>
                </div>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Sign in with your Google account to post reviews with your profile photo, join the public Community board, and keep your wishlist handy.
                </p>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleSignIn}
                className="w-full py-3.5 bg-[#c9a24d] hover:bg-[#d8b463] text-[#090807] text-xs font-bold uppercase tracking-[0.18em] transition-colors disabled:opacity-50"
              >
                {busy ? 'Connecting...' : 'Continue with Google'}
              </button>

              <div className="pt-4 border-t border-zinc-800/80 space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    setWishlistOpen(true);
                  }}
                  className="w-full py-3 border border-zinc-800 hover:border-zinc-600 text-zinc-300 text-xs uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Heart className="w-3.5 h-3.5" />
                  <span>View Saved Wishlist ({wishlistIds.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    navigate('admin');
                  }}
                  className="w-full py-3 text-zinc-400 hover:text-white text-xs uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Store Owner Sign In</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <p className="text-[11px] text-zinc-500 pt-8 border-t border-zinc-900">
          Hell Bound Merchandise · Glasskin Nepal · Draken Studio
        </p>
      </div>
    </div>
  );
}
