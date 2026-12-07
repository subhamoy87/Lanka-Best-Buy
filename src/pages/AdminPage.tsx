import {
  ArrowLeft,
  FolderTree,
  Inbox,
  Lock,
  LogOut,
  Package,
  ShieldCheck,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AdminCategoriesPanel } from '../components/admin/AdminCategoriesPanel';
import { AdminEnquiriesPanel } from '../components/admin/AdminEnquiriesPanel';
import { AdminProductsPanel } from '../components/admin/AdminProductsPanel';
import {
  claimAdminAccess,
  fetchAdminAuthStatus,
  fetchAdminCategories,
  fetchAdminOverview,
  loginAdminAccess,
} from '../lib/api';
import type { AdminOverview, Category } from '../types';

interface AdminPageProps {
  onNavigate: (to: string) => void;
  onCatalogueChanged: () => void;
}

type AdminTab = 'enquiries' | 'products' | 'categories';

export function AdminPage({ onNavigate, onCatalogueChanged }: AdminPageProps) {
  // Keep admin token strictly in React memory (never persisted to localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<
    'loading' | 'env' | 'claimed' | 'unclaimed' | 'static-demo'
  >('loading');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('enquiries');
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    fetchAdminAuthStatus()
      .then((res) => setAuthMode(res.mode))
      .catch(() => setAuthMode('claimed'));
  }, []);

  const refreshAdminSummary = useCallback(
    async (activeToken: string) => {
      try {
        const [ov, cats] = await Promise.all([
          fetchAdminOverview(activeToken),
          fetchAdminCategories(activeToken),
        ]);
        setOverview(ov);
        setCategories(cats);
      } catch {
        setToken(null);
        setAuthError('Your admin session expired. Please sign in again.');
      }
    },
    []
  );

  useEffect(() => {
    if (token) {
      refreshAdminSummary(token);
    }
  }, [token, refreshAdminSummary]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (authMode === 'static-demo') {
      setToken('static-demo-session');
      return;
    }

    if (authMode === 'unclaimed') {
      if (password.length < 8) {
        setAuthError('Please choose a password with at least 8 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setAuthError('Passwords do not match.');
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      const res =
        authMode === 'unclaimed'
          ? await claimAdminAccess(password)
          : await loginAdminAccess(password);
      setToken(res.token);
      setPassword('');
      setConfirmPassword('');
      if (authMode === 'unclaimed') {
        setAuthMode('claimed');
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleDataMutated = () => {
    if (token) {
      refreshAdminSummary(token);
    }
    onCatalogueChanged();
  };

  // =========================================================================
  // AUTHENTICATION GATE (Unauthenticated View)
  // =========================================================================
  if (!token) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full mx-auto space-y-6">
          <div className="text-center space-y-2">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-[#0B1F3A] mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Lanka Best Buy</span>
            </a>
            <div className="w-11 h-11 rounded-lg bg-[#0B1F3A] text-[#D9B45A] flex items-center justify-center mx-auto">
              {authMode === 'unclaimed' || authMode === 'static-demo' ? (
                <ShieldCheck className="w-5 h-5" />
              ) : (
                <Lock className="w-5 h-5" />
              )}
            </div>
            <h1 className="font-editorial text-3xl font-semibold text-[#0B1F3A]">
              {authMode === 'static-demo'
                ? 'Admin Demo Preview'
                : authMode === 'unclaimed'
                  ? 'First-Run Admin Setup'
                  : 'Admin Portal Sign In'}
            </h1>
            <p className="text-sm text-slate-600">
              {authMode === 'static-demo'
                ? 'Hosted on GitHub Pages (static preview). Changes and enquiries save in this browser for demo walkthroughs.'
                : authMode === 'unclaimed'
                  ? 'Set your secure administrator password to claim and lock the Lanka Best Buy dashboard.'
                  : 'Sign in to manage Lanka Best Buy products, categories, and business enquiries.'}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 shadow-sm">
            {authMode === 'loading' ? (
              <div className="py-8 text-center text-sm text-slate-500">Checking authentication status...</div>
            ) : authMode === 'static-demo' ? (
              <div className="space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed bg-[#F8FAFC] border border-slate-200 rounded-md p-3.5">
                  GitHub Pages serves static files without a backend server. In this demo preview, you can test adding products, editing categories, and updating enquiry statuses locally in your browser.
                </p>
                <button
                  type="button"
                  onClick={() => setToken('static-demo-session')}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#14325B] rounded-md transition-colors cursor-pointer"
                >
                  Open Demo Admin Dashboard
                </button>
              </div>
            ) : (
              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {authError && (
                  <div
                    role="alert"
                    className="p-3 text-xs sm:text-sm text-red-800 bg-red-50 border border-red-200 rounded-md"
                  >
                    {authError}
                  </div>
                )}

                <div>
                  <label htmlFor="admin-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {authMode === 'unclaimed' ? 'Create Admin Password (min 8 characters)' : 'Administrator Password'}
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    required
                    autoComplete={authMode === 'unclaimed' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter administrator password"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20 focus:border-[#0B1F3A]"
                  />
                </div>

                {authMode === 'unclaimed' && (
                  <div>
                    <label htmlFor="admin-password-confirm" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Confirm Admin Password
                    </label>
                    <input
                      id="admin-password-confirm"
                      type="password"
                      required
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter administrator password"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B1F3A]/20 focus:border-[#0B1F3A]"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0B1F3A] hover:bg-[#14325B] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
                >
                  {authSubmitting
                    ? 'Verifying...'
                    : authMode === 'unclaimed'
                      ? 'Set Password & Open Dashboard'
                      : 'Sign In to Dashboard'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // AUTHENTICATED ADMIN WORKSPACE
  // =========================================================================
  const navItems: { id: AdminTab; label: string; icon: typeof Inbox; count?: number }[] = [
    {
      id: 'enquiries',
      label: 'Enquiries',
      icon: Inbox,
      count: overview?.statusBreakdown.New,
    },
    {
      id: 'products',
      label: 'Products',
      icon: Package,
      count: overview?.productCount,
    },
    {
      id: 'categories',
      label: 'Categories',
      icon: FolderTree,
      count: overview?.categoryCount,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Sidebar (240px on desktop) */}
      <aside className="lg:w-60 bg-[#0B1F3A] text-white shrink-0 flex flex-col justify-between">
        <div>
          <div className="px-6 py-5 border-b border-white/10">
            <div className="font-editorial text-xl font-semibold text-white">Lanka Best Buy</div>
            <div className="text-xs text-[#D9B45A] mt-0.5">Catalogue Admin Console</div>
          </div>

          <nav aria-label="Admin sections" className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-white/15 text-white'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span className="font-mono tabular-nums text-xs text-[#D9B45A]">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 flex lg:flex-col gap-2">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 rounded-md transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>View Public Site</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setToken(null);
              setOverview(null);
            }}
            className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 rounded-md transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0">
        {/* Top Context Header */}
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-500">
              Admin Dashboard /{' '}
              <span className="text-[#0B1F3A] font-medium capitalize">{activeTab}</span>
            </div>
            <h1 className="font-editorial text-2xl font-semibold text-[#0B1F3A] mt-0.5 capitalize">
              {activeTab === 'enquiries'
                ? 'Business Enquiries'
                : activeTab === 'products'
                  ? 'Product Management'
                  : 'Category Management'}
            </h1>
          </div>
        </header>

        <main className="p-6 max-w-7xl mx-auto space-y-6">
          {/* KPI Strip */}
          {overview && (
            <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
              <div className="p-4 sm:p-5">
                <div className="text-xs text-slate-500">New Enquiries</div>
                <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-[#0B1F3A]">
                  {overview.statusBreakdown.New}
                </div>
              </div>
              <div className="p-4 sm:p-5">
                <div className="text-xs text-slate-500">Total Enquiries</div>
                <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-[#0B1F3A]">
                  {overview.totalEnquiries}
                </div>
              </div>
              <div className="p-4 sm:p-5">
                <div className="text-xs text-slate-500">Listed Products</div>
                <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-[#0B1F3A]">
                  {overview.productCount}
                </div>
                <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {overview.featuredCount} featured
                </div>
              </div>
              <div className="p-4 sm:p-5">
                <div className="text-xs text-slate-500">Categories</div>
                <div className="mt-1 font-mono tabular-nums text-2xl font-semibold text-[#0B1F3A]">
                  {overview.categoryCount}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'enquiries' && (
            <AdminEnquiriesPanel token={token} onDataMutated={handleDataMutated} />
          )}

          {activeTab === 'products' && (
            <AdminProductsPanel
              token={token}
              categories={categories}
              onDataMutated={handleDataMutated}
            />
          )}

          {activeTab === 'categories' && (
            <AdminCategoriesPanel
              token={token}
              categories={categories}
              onDataMutated={handleDataMutated}
            />
          )}
        </main>
      </div>
    </div>
  );
}
