import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  ShieldAlert,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ADMIN_EMAIL } from '../../firebase';

type AuthMode = 'signin' | 'forgot' | 'reset';

function mapFirebaseAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please double-check your credentials.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes and try again.';
    case 'auth/operation-not-allowed':
    case 'auth/configuration-not-found':
      return 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method → Email/Password). Use Google Sign-In below or enable it in the console.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/expired-action-code':
    case 'auth/invalid-action-code':
      return 'This password reset link or code is invalid or expired. Request a new reset email.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before completing.';
    case 'auth/unauthorized-domain': {
      const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
      return `The domain "${host}" is not authorized for Google sign-in yet. Add "${host}" in Firebase Console → Authentication → Settings → Authorized domains, then try again.`;
    }
    default:
      return err instanceof Error ? err.message : 'Authentication failed. Please try again.';
  }
}

export function AdminLoginPage() {
  const {
    navigate,
    user,
    isAdmin,
    signInWithEmail,
    signInWithGoogle,
    sendPasswordReset,
    confirmResetCode,
    sendAdminVerificationEmail,
    signOutUser,
    effectiveSiteConfig,
  } = useStore();

  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Detect Firebase password reset ?oobCode=... on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hashQuery = window.location.hash.includes('?')
      ? new URLSearchParams(window.location.hash.split('?')[1])
      : null;
    const oob = params.get('oobCode') || hashQuery?.get('oobCode');
    if (oob) {
      setResetCode(oob);
      setMode('reset');
    }
  }, []);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await signInWithEmail(email, password);
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await sendPasswordReset(email);
      setNotice(
        'If an account exists for that email, a password reset link has been sent. Check your inbox and spam folder.'
      );
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmNewPassword) {
      setError('New passwords do not match.');
      return;
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await confirmResetCode(resetCode, newPassword);
      setNotice('Password updated successfully. You can now sign in with your new password.');
      setMode('signin');
      setPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      setResetCode('');
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSendVerification = async () => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await sendAdminVerificationEmail();
      setNotice('Verification email sent. Verify your inbox, then sign out and sign back in.');
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060608] text-zinc-100 flex flex-col justify-between relative overflow-hidden">
      {/* Subtle architectural grid lines */}
      <div
        className="pointer-events-none fixed inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #c9a24d 1px, transparent 1px), linear-gradient(to bottom, #c9a24d 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      {/* Slim top return bar */}
      <header className="relative z-10 px-6 py-5 flex items-center justify-between max-w-6xl w-full mx-auto">
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Storefront</span>
        </button>

        <span className="text-[11px] uppercase tracking-[0.24em] text-[#c9a24d]">
          Authorized Personnel Only
        </span>
      </header>

      {/* Main Centered Auth Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-[440px] border border-[#c9a24d]/25 bg-[#0b0b0f] p-8 sm:p-10 space-y-7 shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
          {/* Dual Brand Header */}
          <div className="text-center space-y-3 border-b border-white/10 pb-6">
            <div className="flex items-center justify-center gap-3 text-[10px] uppercase tracking-[0.26em] text-zinc-400">
              <span className="text-white font-biker tracking-[0.18em] text-xs">
                {effectiveSiteConfig.brands.hellbound.shortName}
              </span>
              <span className="w-1 h-1 rounded-full bg-[#c9a24d]" />
              <span className="text-[#c9a24d] font-luxury tracking-[0.18em] text-xs">
                {effectiveSiteConfig.brands.draken.shortName}
              </span>
            </div>
            <div className="w-11 h-11 mx-auto border border-[#c9a24d]/40 bg-[#c9a24d]/10 flex items-center justify-center">
              {mode === 'forgot' || mode === 'reset' ? (
                <KeyRound className="w-4 h-4 text-[#c9a24d]" />
              ) : (
                <Lock className="w-4 h-4 text-[#c9a24d]" />
              )}
            </div>
            <div>
              <h1 className="font-luxury text-3xl text-white tracking-wide">
                {user && !isAdmin
                  ? 'Access Restricted'
                  : mode === 'forgot'
                    ? 'Reset Password'
                    : mode === 'reset'
                      ? 'Set New Password'
                      : 'Admin Sign In'}
              </h1>
              <p className="mt-1.5 text-xs text-zinc-400 leading-relaxed">
                {user && !isAdmin
                  ? 'Your current session does not have verified administrator privileges.'
                  : mode === 'forgot'
                    ? 'Enter your administrator email to receive a secure password reset link.'
                    : mode === 'reset'
                      ? 'Confirm your reset code and choose a strong new password.'
                      : 'Private management suite for Hell Bound Merchandise, Draken Studio & Glasskin Nepal.'}
              </p>
            </div>
          </div>

          {error && (
            <div className="p-3.5 border border-red-800/70 bg-red-950/40 text-red-200 text-xs flex items-start gap-2.5 leading-relaxed">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="p-3.5 border border-emerald-800/70 bg-emerald-950/40 text-emerald-200 text-xs flex items-start gap-2.5 leading-relaxed">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
              <span>{notice}</span>
            </div>
          )}

          {/* Signed in but unverified or non-admin */}
          {user && !isAdmin ? (
            <div className="space-y-4">
              <div className="p-4 border border-red-900/60 bg-red-950/30 text-xs space-y-1.5">
                <p className="text-red-300 uppercase tracking-wider text-[10px] font-semibold">Access Denied</p>
                <p className="text-white font-medium">{user.email}</p>
                <p className="text-zinc-300 leading-relaxed">
                  Only the three authorized administrator Google accounts have permission to access this dashboard.
                </p>
                <p className="text-zinc-500 pt-1">
                  Email verified:{' '}
                  <span className={user.emailVerified ? 'text-emerald-400' : 'text-amber-400'}>
                    {user.emailVerified ? 'Yes' : 'No (verification required)'}
                  </span>
                </p>
              </div>

              {!user.emailVerified && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleSendVerification()}
                  className="w-full py-3 bg-[#c9a24d] hover:bg-[#d8b463] disabled:opacity-50 text-[#090807] text-xs font-bold uppercase tracking-[0.16em] transition-colors inline-flex items-center justify-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  <span>Send Verification Email</span>
                </button>
              )}

              <button
                type="button"
                disabled={busy}
                onClick={() => void signOutUser()}
                className="w-full py-3 border border-white/20 hover:border-white text-zinc-200 text-xs font-semibold uppercase tracking-[0.16em] transition-colors inline-flex items-center justify-center gap-2"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out &amp; Switch Account</span>
              </button>
            </div>
          ) : mode === 'signin' ? (
            <div className="space-y-5">
              <form onSubmit={handleSignIn} className="space-y-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.18em] text-zinc-400 mb-1.5">
                    Admin Email
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={ADMIN_EMAIL}
                    className="w-full px-3.5 py-3 bg-[#07070a] border border-white/15 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#c9a24d] transition-colors"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] uppercase tracking-[0.18em] text-zinc-400">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setNotice(null);
                        setMode('forgot');
                      }}
                      className="text-[11px] text-[#c9a24d] hover:text-[#e3c278] transition-colors"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full px-3.5 py-3 pr-11 bg-[#07070a] border border-white/15 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#c9a24d] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full py-3.5 bg-[#c9a24d] hover:bg-[#d8b463] disabled:opacity-50 text-[#090807] text-xs font-bold uppercase tracking-[0.2em] transition-colors"
                >
                  {busy ? 'Signing In...' : 'Sign In with Email'}
                </button>
              </form>

              <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.2em] text-zinc-500">
                <span className="h-px flex-1 bg-white/10" />
                <span>or</span>
                <span className="h-px flex-1 bg-white/10" />
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => void handleGoogleSignIn()}
                className="w-full py-3 border border-white/20 hover:border-white bg-white/[0.03] hover:bg-white/[0.08] text-white text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
              >
                Continue with Authorized Google Account
              </button>

              <div className="flex items-center justify-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setNotice(null);
                    setMode('reset');
                  }}
                  className="text-[11px] text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  Have a password reset code? Enter it here
                </button>
              </div>
            </div>
          ) : mode === 'forgot' ? (
            <form onSubmit={handleForgot} className="space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-zinc-400 mb-1.5">
                  Administrator Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={ADMIN_EMAIL}
                  className="w-full px-3.5 py-3 bg-[#07070a] border border-white/15 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#c9a24d]"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-3.5 bg-[#c9a24d] hover:bg-[#d8b463] disabled:opacity-50 text-[#090807] text-xs font-bold uppercase tracking-[0.2em]"
              >
                {busy ? 'Sending...' : 'Send Reset Link'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setNotice(null);
                  setMode('signin');
                }}
                className="w-full py-2.5 text-xs text-zinc-400 hover:text-white"
              >
                Back to Sign In
              </button>
            </form>
          ) : (
            <form onSubmit={handleReset} className="space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-zinc-400 mb-1.5">
                  Reset Code (from email link)
                </label>
                <input
                  type="text"
                  required
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  placeholder="Paste oobCode from your reset email"
                  className="w-full px-3.5 py-3 bg-[#07070a] border border-white/15 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#c9a24d]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-zinc-400 mb-1.5">
                  New Password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full px-3.5 py-3 bg-[#07070a] border border-white/15 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#c9a24d]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.18em] text-zinc-400 mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="w-full px-3.5 py-3 bg-[#07070a] border border-white/15 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#c9a24d]"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full py-3.5 bg-[#c9a24d] hover:bg-[#d8b463] disabled:opacity-50 text-[#090807] text-xs font-bold uppercase tracking-[0.2em]"
              >
                {busy ? 'Updating...' : 'Confirm Password Reset'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setNotice(null);
                  setMode('signin');
                }}
                className="w-full py-2.5 text-xs text-zinc-400 hover:text-white"
              >
                Back to Sign In
              </button>
            </form>
          )}
        </div>
      </main>

      <footer className="relative z-10 py-5 text-center text-[11px] text-zinc-600 tracking-wider">
        Encrypted session verified via Firebase Authentication
      </footer>
    </div>
  );
}
