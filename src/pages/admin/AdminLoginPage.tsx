import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, AlertCircle } from 'lucide-react';
import { Logo } from '../../components/Logo';
import { SeoHead } from '../../components/SeoHead';
import { useAuth } from '../../context/AuthContext';

export const AdminLoginPage: React.FC = () => {
  const { user, isAdmin, loading, authError, signInWithGoogle } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user && isAdmin) {
      navigate('/admin', { replace: true });
    }
  }, [loading, user, isAdmin, navigate]);

  return (
    <>
      <SeoHead
        title="Admin Login | Furniture Vibe"
        description="Authorized single-administrator login portal for Furniture Vibe."
        noindex
      />
      <div className="min-h-screen bg-[#252522] text-[#F4F0E8] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#F4F0E8] text-[#252522] rounded-xl p-8 border border-[#C5A77D]/40">
          <div className="flex items-center justify-between mb-6">
            <Logo />
            <Lock className="w-5 h-5 text-[#76563B]" aria-hidden="true" />
          </div>

          <h1 className="font-display text-3xl font-semibold text-[#252522]">
            Administrator Sign-In
          </h1>
          <p className="text-sm text-[#252522]/75 mt-2 leading-relaxed">
            Private management console for Furniture Vibe. Public registration is disabled; only the authorized administrator Google account may access this workspace.
          </p>

          {authError && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-red-900 text-xs leading-relaxed"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={() => void signInWithGoogle()}
            className="mt-6 w-full px-5 py-3.5 bg-[#252522] text-[#F4F0E8] text-sm font-semibold rounded-lg hover:bg-[#76563B] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {loading ? 'Checking Session...' : 'Sign in with Google'}
          </button>

          <div className="mt-6 pt-5 border-t border-[#252522]/10 flex items-center justify-between text-xs text-[#252522]/70">
            <Link to="/" className="hover:text-[#252522] underline-offset-2 hover:underline">
              ← Back to Public Website
            </Link>
            <span>Single-Admin Protected</span>
          </div>
        </div>
      </div>
    </>
  );
};
