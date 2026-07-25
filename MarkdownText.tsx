import React, { useState } from 'react';
import { Eye, EyeOff, AtSign, ArrowRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { UserProfile } from '../types';

interface LoginScreenProps {
  onLoginSuccess: (user: UserProfile) => void;
  onOpenForgotPassword: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLoginSuccess,
  onOpenForgotPassword,
}) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('alex.morgan@example.com');
  const [password, setPassword] = useState('••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email || !password) {
      setError('Please fill in both email and password.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess({
        name: email.split('@')[0].replace('.', ' ') || 'Alex Morgan',
        email: email,
        avatarUrl:
          'https://lh3.googleusercontent.com/aida-public/AB6AXuCX9BU5YM8rgrB7YvA2RZdqQyYYGMdAyScX9yYUztBAWqB_CvJLHxgW7bMpY66o1oiBNzcQimSdgepeCFLkmElsWHPNGAzQjbOSC3wvdgzn7xCK4YLHAlIJN_gs54UB8ymr1Cf5xk4j4fYZuvi2xJnoZJh_siQT-xAua6z9K7GNXfSr_-X4-lszkAVhetQ2iPgp5Y43fENWvdDoM-GZEbYlafMVKnygLg7xsoUEM2VqWL3zmWZ18-xvQ-Z-nnENcKPD0eGxWKczWhpZ',
        isPro: true,
      });
    }, 600);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-surface dark:bg-zinc-950 font-sans text-on-surface dark:text-zinc-100 transition-colors">
      <main className="w-full max-w-[440px] animate-in fade-in slide-in-from-bottom-4 duration-500">
        {/* Login Card */}
        <div className="bg-surface-card dark:bg-zinc-900 rounded-2xl p-8 md:p-10 tactile-shadow border border-outline-variant dark:border-zinc-800 transition-colors">
          {/* Branding Header */}
          <div className="flex flex-col items-center mb-8 text-center">
            <div className="w-16 h-16 bg-black dark:bg-white text-white dark:text-black rounded-2xl flex items-center justify-center mb-4 shadow-md font-heading font-bold text-2xl tracking-wider">
              MC
            </div>
            <h1 className="font-heading text-2xl font-bold tracking-tight text-primary dark:text-white">
              My Chat
            </h1>
            <p className="text-sm text-secondary dark:text-zinc-400 mt-1 font-normal">
              Professional intelligence, simplified.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs text-center font-medium">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleAuthSubmit} className="space-y-5">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-primary dark:text-zinc-200"
              >
                Email Address
              </label>
              <div className="relative group">
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full h-12 pl-4 pr-11 bg-surface-low dark:bg-zinc-800 border border-outline-variant dark:border-zinc-700 rounded-xl text-sm outline-none transition-all duration-200 inner-recessed focus:border-black dark:focus:border-white text-primary dark:text-white"
                  required
                />
                <AtSign className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 text-secondary dark:text-zinc-400 group-focus-within:text-black dark:group-focus-within:text-white transition-colors" />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-primary dark:text-zinc-200"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={onOpenForgotPassword}
                  className="text-xs text-secondary dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors underline underline-offset-4"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative group">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-12 pl-4 pr-11 bg-surface-low dark:bg-zinc-800 border border-outline-variant dark:border-zinc-700 rounded-xl text-sm outline-none transition-all duration-200 inner-recessed focus:border-black dark:focus:border-white text-primary dark:text-white"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-secondary dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors p-1"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center gap-2 pt-1">
              <input
                id="remember"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-outline-variant dark:border-zinc-700 text-black dark:text-white focus:ring-black dark:focus:ring-white"
              />
              <label
                htmlFor="remember"
                className="text-xs text-secondary dark:text-zinc-400 select-none cursor-pointer"
              >
                Stay logged in for 30 days
              </label>
            </div>

            {/* Action Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 mt-2 bg-black dark:bg-white text-white dark:text-black font-semibold text-sm rounded-xl shadow-lg btn-tactile transition-all duration-200 flex items-center justify-center gap-2 hover:opacity-90 active:scale-98 disabled:opacity-50"
            >
              {isLoading ? (
                <span className="animate-pulse">Signing in...</span>
              ) : (
                <>
                  <span>{isSignUp ? 'Create Account' : 'Log In'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Secondary Actions */}
          <div className="mt-8 pt-6 border-t border-outline-variant/40 dark:border-zinc-800 text-center">
            <p className="text-xs text-secondary dark:text-zinc-400">
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button
                type="button"
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-primary dark:text-white font-semibold hover:underline underline-offset-4 ml-1"
              >
                {isSignUp ? 'Log in here' : 'Sign up for free'}
              </button>
            </p>
          </div>
        </div>

        {/* Footnote */}
        <footer className="mt-8 text-center px-4">
          <nav className="flex justify-center gap-6 mb-3">
            <a href="#" className="text-xs text-secondary dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors">
              Privacy
            </a>
            <a href="#" className="text-xs text-secondary dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors">
              Terms
            </a>
            <a href="#" className="text-xs text-secondary dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors">
              Status
            </a>
          </nav>
          <p className="text-[11px] text-secondary/60 dark:text-zinc-500">
            © 2026 My Chat AI. All rights reserved.
          </p>
        </footer>
      </main>
    </div>
  );
};
