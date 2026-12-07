import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { usePortfolio } from '../../context/PortfolioContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

export function AdminLoginPage() {
  const { admin, loginWithSupabase, enterLocalPreviewAdmin } = usePortfolio();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [mode, setMode] = useState<'login' | 'forgot' | 'recovery'>(() => {
    if (typeof window !== 'undefined' && window.location.hash.includes('type=recovery')) {
      return 'recovery';
    }
    return 'login';
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useDocumentMeta({
    title: 'Admin Sign In — Godsfavour Innocent Portfolio',
    description: 'Private CMS sign in for portfolio administration.',
    path: '/admin/login',
  });

  useEffect(() => {
    if (!supabase) return;
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setMode('recovery');
        setError(null);
        setNotice('Enter a new password for your administrator account.');
      }
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  if (admin.authenticated && mode !== 'recovery') {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!email.trim() || !password) {
      setError('Enter your administrator email and password.');
      return;
    }
    setLoading(true);
    try {
      await loginWithSupabase(email, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setError(null);
    setNotice(null);
    if (!email.trim()) {
      setError('Enter your administrator email address.');
      return;
    }
    setLoading(true);
    try {
      const redirectTo = `${window.location.origin}/admin/login`;
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo,
      });
      if (resetError) throw new Error(resetError.message);
      setNotice('Password reset link sent. Check your inbox and open the link on this domain.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send password reset email.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setError(null);
    setNotice(null);
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
      if (updateError) throw new Error(updateError.message);
      setMode('login');
      setNewPassword('');
      setConfirmPassword('');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setLoading(false);
    }
  };

  const handleEnterPreview = () => {
    enterLocalPreviewAdmin();
    navigate('/admin', { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#040F1C] px-5 py-10 text-white sm:px-8">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs text-[#A9B8CC] transition-colors hover:text-[#FFC766]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Portfolio</span>
        </Link>
      </div>

      <div className="mx-auto my-auto w-full max-w-md border border-white/12 bg-[#061425] p-8 sm:p-10">
        <div className="flex items-center gap-3 text-[#FFC766]">
          <Lock className="h-5 w-5" aria-hidden="true" />
          <span className="font-mono text-xs">Private Administration</span>
        </div>

        <h1 className="mt-4 font-editorial text-3xl font-semibold text-white">
          {mode === 'recovery'
            ? 'Set New Password'
            : mode === 'forgot'
              ? 'Reset Admin Password'
              : 'Portfolio CMS Sign In'}
        </h1>
        <p className="mt-2 text-sm text-[#A9B8CC]">
          Restricted to authorised administrator accounts. Public registration is disabled.
        </p>

        {isSupabaseConfigured ? (
          mode === 'recovery' ? (
            <form onSubmit={(e) => void handleUpdatePassword(e)} className="mt-8 space-y-5">
              <div>
                <label htmlFor="new-password" className="block text-xs font-medium text-[#A9B8CC]">
                  New Password
                </label>
                <input
                  id="new-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="mt-2 w-full border border-white/15 bg-[#040F1C] px-4 py-3 text-sm text-white focus:border-[#FFA619]"
                />
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="block text-xs font-medium text-[#A9B8CC]"
                >
                  Confirm New Password
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-2 w-full border border-white/15 bg-[#040F1C] px-4 py-3 text-sm text-white focus:border-[#FFA619]"
                />
              </div>

              {error ? (
                <div
                  role="alert"
                  className="border border-red-400/40 bg-red-950/35 px-4 py-3 text-xs text-red-200"
                >
                  {error}
                </div>
              ) : null}
              {notice ? (
                <div className="border border-[#FFA619]/40 bg-[#071A2F] px-4 py-3 text-xs text-[#FFC766]">
                  {notice}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#FFA619] py-3.5 text-sm font-semibold text-[#040F1C] transition-colors hover:bg-[#FFC766] disabled:opacity-60"
              >
                {loading ? 'Updating Password...' : 'Save Password & Continue'}
              </button>
            </form>
          ) : mode === 'forgot' ? (
            <form onSubmit={(e) => void handleSendReset(e)} className="mt-8 space-y-5">
              <div>
                <label htmlFor="reset-email" className="block text-xs font-medium text-[#A9B8CC]">
                  Administrator Email
                </label>
                <input
                  id="reset-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="godsfavourinnocent@gmail.com"
                  className="mt-2 w-full border border-white/15 bg-[#040F1C] px-4 py-3 text-sm text-white focus:border-[#FFA619]"
                />
              </div>

              {error ? (
                <div
                  role="alert"
                  className="border border-red-400/40 bg-red-950/35 px-4 py-3 text-xs text-red-200"
                >
                  {error}
                </div>
              ) : null}
              {notice ? (
                <div className="border border-[#FFA619]/40 bg-[#071A2F] px-4 py-3 text-xs text-[#FFC766]">
                  {notice}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#FFA619] py-3.5 text-sm font-semibold text-[#040F1C] transition-colors hover:bg-[#FFC766] disabled:opacity-60"
              >
                {loading ? 'Sending Reset Link...' : 'Send Password Reset Link'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setNotice(null);
                }}
                className="w-full text-center text-xs text-[#A9B8CC] hover:text-white"
              >
                Back to password sign in
              </button>
            </form>
          ) : (
            <form onSubmit={(e) => void handleSubmit(e)} className="mt-8 space-y-5">
              <div>
                <label htmlFor="admin-email" className="block text-xs font-medium text-[#A9B8CC]">
                  Administrator Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="godsfavourinnocent@gmail.com"
                  className="mt-2 w-full border border-white/15 bg-[#040F1C] px-4 py-3 text-sm text-white focus:border-[#FFA619]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-medium text-[#A9B8CC]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot');
                      setError(null);
                      setNotice(null);
                    }}
                    className="text-xs text-[#FFC766] hover:text-white"
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-2 w-full border border-white/15 bg-[#040F1C] px-4 py-3 text-sm text-white focus:border-[#FFA619]"
                />
              </div>

              {error ? (
                <div
                  role="alert"
                  className="border border-red-400/40 bg-red-950/35 px-4 py-3 text-xs text-red-200"
                >
                  {error}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#FFA619] py-3.5 text-sm font-semibold text-[#040F1C] transition-colors hover:bg-[#FFC766] disabled:opacity-60"
              >
                {loading ? 'Signing In...' : 'Sign In to Dashboard'}
              </button>
            </form>
          )
        ) : (
          <div className="mt-8 space-y-5">
            <div className="border border-[#FFA619]/30 bg-[#071A2F] p-5 text-xs leading-relaxed text-[#A9B8CC]">
              <div className="flex items-center gap-2 font-medium text-[#FFC766]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Supabase Environment Not Connected Yet</span>
              </div>
              <p className="mt-2.5">
                Once you set <code className="font-mono text-white">VITE_SUPABASE_URL</code> and{' '}
                <code className="font-mono text-white">VITE_SUPABASE_ANON_KEY</code> and run the SQL
                migrations in <code className="font-mono text-white">supabase/migrations/</code>, this
                login screen enforces real Supabase Auth and row-level administrator checks.
              </p>
              <p className="mt-2">
                Right now, you can open the interactive local preview CMS to inspect all 35 initial
                records, test verification workflows, upload preview images, and edit site content.
              </p>
            </div>

            <button
              type="button"
              onClick={handleEnterPreview}
              className="w-full bg-[#FFA619] py-3.5 text-sm font-semibold text-[#040F1C] transition-colors hover:bg-[#FFC766]"
            >
              Open Local CMS Preview
            </button>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-[#A9B8CC]">
        Godsfavour Innocent · godsfavour.faiiya.com.ng
      </p>
    </div>
  );
}
